import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      prompt,
      systemPrompt,
      action,
      provider,
      model,
      apiKey,
      baseUrl,
      temperature,
      maxTokens,
    } = body

    if (!prompt) {
      return NextResponse.json({ error: 'متن درخواست الزامی است' }, { status: 400 })
    }

    // Determine which provider to use
    const useProvider = provider || 'zai'

    // If using external API with custom key
    if (useProvider !== 'zai' && apiKey) {
      return handleExternalProvider({
        prompt,
        systemPrompt: systemPrompt || 'تو یک دستیار هوشمند ویرایش متن هستی. فقط متن درخواست شده را برگردان.',
        provider: useProvider,
        model: model || 'gpt-4o-mini',
        apiKey,
        baseUrl: baseUrl || '',
        temperature: temperature ?? 0.7,
        maxTokens: maxTokens ?? 2000,
      })
    }

    // Default: Use ZAI SDK
    return handleZAIProvider({
      prompt,
      systemPrompt: systemPrompt || 'تو یک دستیار هوشمند ویرایش متن هستی. فقط متن درخواست شده را برگردان، بدون توضیح اضافی.',
      temperature: temperature ?? 0.7,
      maxTokens: maxTokens ?? 2000,
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'خطای داخلی سرور'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}

async function handleZAIProvider({
  prompt,
  systemPrompt,
  temperature,
  maxTokens,
}: {
  prompt: string
  systemPrompt: string
  temperature: number
  maxTokens: number
}) {
  try {
    const zai = await ZAI.create()

    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const completion = await zai.chat.completions.create({
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: prompt },
            ],
            temperature,
            max_tokens: maxTokens,
            stream: true,
          })

          for await (const chunk of completion) {
            const content = chunk.choices[0]?.delta?.content
            if (content) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
              )
            }
          }

          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          controller.close()
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'خطای ناشناخته'
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: errorMessage })}\n\n`)
          )
          controller.close()
        }
      },
    })

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'خطای داخلی'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}

async function handleExternalProvider({
  prompt,
  systemPrompt,
  provider,
  model,
  apiKey,
  baseUrl,
  temperature,
  maxTokens,
}: {
  prompt: string
  systemPrompt: string
  provider: string
  model: string
  apiKey: string
  baseUrl: string
  temperature: number
  maxTokens: number
}) {
  try {
    let endpoint = ''
    let headers: Record<string, string> = {}
    let requestBody: Record<string, unknown> = {}

    if (provider === 'openai' || provider === 'custom') {
      // OpenAI-compatible API
      endpoint = baseUrl
        ? `${baseUrl}/chat/completions`
        : 'https://api.openai.com/v1/chat/completions'
      headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      }
      requestBody = {
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
        temperature,
        max_tokens: maxTokens,
        stream: true,
      }
    } else if (provider === 'gemini') {
      // Google Gemini API
      endpoint = baseUrl
        ? `${baseUrl}/models/${model}:streamGenerateContent?alt=sse&key=${apiKey}`
        : `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${apiKey}`
      headers = { 'Content-Type': 'application/json' }
      requestBody = {
        contents: [{ parts: [{ text: prompt }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
        },
      }
    } else if (provider === 'claude') {
      // Anthropic Claude API
      endpoint = baseUrl
        ? `${baseUrl}/messages`
        : 'https://api.anthropic.com/v1/messages'
      headers = {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      }
      requestBody = {
        model,
        max_tokens: maxTokens,
        system: systemPrompt,
        messages: [{ role: 'user', content: prompt }],
        stream: true,
      }
    } else {
      return NextResponse.json({ error: 'ارائه‌دهنده پشتیبانی نمی‌شود' }, { status: 400 })
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(requestBody),
    })

    if (!response.ok) {
      const errorText = await response.text()
      let errorMsg = `خطای ${provider}: ${response.status}`
      try {
        const errorJson = JSON.parse(errorText)
        errorMsg = errorJson.error?.message || errorJson.error?.type || errorJson.message || errorMsg
      } catch {
        // Use default error message
      }
      return NextResponse.json({ error: errorMsg }, { status: response.status })
    }

    // Stream the response, normalizing to our SSE format
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const reader = response.body?.getReader()
          if (!reader) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'پاسخی دریافت نشد' })}\n\n`))
            controller.close()
            return
          }

          const decoder = new TextDecoder()
          let buffer = ''

          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split('\n')
            buffer = lines.pop() || ''

            for (const line of lines) {
              const trimmed = line.trim()
              if (!trimmed || !trimmed.startsWith('data: ')) continue

              const data = trimmed.slice(6)
              if (data === '[DONE]') continue

              try {
                const parsed = JSON.parse(data)

                if (provider === 'openai' || provider === 'custom') {
                  const content = parsed.choices?.[0]?.delta?.content
                  if (content) {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`))
                  }
                } else if (provider === 'gemini') {
                  const content = parsed.candidates?.[0]?.content?.parts?.[0]?.text
                  if (content) {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`))
                  }
                } else if (provider === 'claude') {
                  if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: parsed.delta.text })}\n\n`))
                  }
                }
              } catch {
                // Skip unparseable chunks
              }
            }
          }

          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          controller.close()
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'خطای ناشناخته'
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: errorMessage })}\n\n`))
          controller.close()
        }
      },
    })

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'خطای اتصال'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
