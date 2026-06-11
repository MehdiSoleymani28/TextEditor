'use client'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Sparkles,
  Key,
  Globe,
  Settings2,
  CheckCircle,
  AlertCircle,
  Info,
  Eye,
  EyeOff,
} from 'lucide-react'
import { useEditorStore } from '@/store/editor-store'
import {
  AI_MODELS,
  AI_PROVIDER_CONFIG,
  AI_ACTION_LABELS,
} from '@/types/editor'
import type { AIProvider, AIModelOption } from '@/types/editor'
import { useCallback, useState, useEffect } from 'react'
import { toast } from 'sonner'

export default function AISettingsPanel() {
  const { aiSettings, setAISettings, aiSettingsOpen, setAISettingsOpen, resetAISettings } = useEditorStore()
  const [showApiKey, setShowApiKey] = useState(false)
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle')

  const currentProviderConfig = AI_PROVIDER_CONFIG[aiSettings.provider]
  const needsApiKey = currentProviderConfig?.needsApiKey
  const isZAI = aiSettings.provider === 'zai'

  // Get models for current provider
  const availableModels = AI_MODELS.filter((m) => m.provider === aiSettings.provider)
  const customModelOption: AIModelOption = {
    id: 'custom',
    name: 'مدل سفارشی',
    provider: 'custom',
    description: 'وارد کردن نام مدل دستی',
  }

  const handleProviderChange = useCallback(
    (provider: string) => {
      const p = provider as AIProvider
      const models = AI_MODELS.filter((m) => m.provider === p)
      setAISettings({
        provider: p,
        model: models[0]?.id || '',
        baseUrl: AI_PROVIDER_CONFIG[p]?.baseUrl || '',
      })
      setTestStatus('idle')
    },
    [setAISettings]
  )

  const handleModelChange = useCallback(
    (modelId: string) => {
      setAISettings({ model: modelId })
      setTestStatus('idle')
    },
    [setAISettings]
  )

  const handleTestConnection = useCallback(async () => {
    setTestStatus('testing')
    try {
      const response = await fetch('/api/ai?XTransformPort=3000', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: 'سلام، لطفا کلمه «تست» را بنویس.',
          systemPrompt: 'فقط کلمه درخواست شده را بنویس.',
          action: 'rewrite',
          provider: aiSettings.provider,
          model: aiSettings.model,
          apiKey: aiSettings.apiKey,
          baseUrl: aiSettings.baseUrl,
          maxTokens: 50,
        }),
      })

      if (response.ok) {
        setTestStatus('success')
        toast.success('اتصال با موفقیت برقرار شد')
      } else {
        const data = await response.json().catch(() => ({}))
        setTestStatus('error')
        toast.error(`خطا: ${data.error || response.status}`)
      }
    } catch {
      setTestStatus('error')
      toast.error('خطا در اتصال')
    }
  }, [aiSettings])

  // Reset test status on settings change
  useEffect(() => {
    setTestStatus('idle')
  }, [aiSettings.provider, aiSettings.model, aiSettings.apiKey])

  return (
    <Dialog open={aiSettingsOpen} onOpenChange={setAISettingsOpen}>
      <DialogContent className="max-w-lg" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-600" />
            تنظیمات هوش مصنوعی
          </DialogTitle>
          <DialogDescription>
            مدل، ارائه‌دهنده و کلید API هوش مصنوعی را پیکربندی کنید
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="provider" className="mt-2">
          <TabsList className="w-full">
            <TabsTrigger value="provider" className="flex-1">
              <Globe className="h-3.5 w-3.5 ml-1" />
              ارائه‌دهنده
            </TabsTrigger>
            <TabsTrigger value="advanced" className="flex-1">
              <Settings2 className="h-3.5 w-3.5 ml-1" />
              پیشرفته
            </TabsTrigger>
            <TabsTrigger value="actions" className="flex-1">
              <Info className="h-3.5 w-3.5 ml-1" />
              عملیات‌ها
            </TabsTrigger>
          </TabsList>

          {/* Provider Tab */}
          <TabsContent value="provider" className="space-y-4 mt-4">
            {/* Provider Select */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">ارائه‌دهنده</Label>
              <Select value={aiSettings.provider} onValueChange={handleProviderChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  {Object.entries(AI_PROVIDER_CONFIG).map(([key, cfg]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        <span>{cfg.name}</span>
                        {!cfg.needsApiKey && (
                          <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">
                            رایگان
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {isZAI && (
                <p className="text-xs text-muted-foreground flex items-start gap-1.5 mt-1">
                  <CheckCircle className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" />
                  مدل پیش‌فرض سیستم — بدون نیاز به API Key. آماده استفاده!
                </p>
              )}
            </div>

            {/* Model Select */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">مدل</Label>
              <Select value={aiSettings.model} onValueChange={handleModelChange}>
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب مدل" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  {availableModels.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      <div>
                        <span className="font-medium">{m.name}</span>
                        {m.description && (
                          <span className="text-xs text-muted-foreground mr-2">— {m.description}</span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                  {!isZAI && (
                    <SelectItem value="custom">
                      <span className="font-medium">{customModelOption.name}</span>
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Custom model name input */}
            {aiSettings.model === 'custom' && !isZAI && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">نام مدل سفارشی</Label>
                <Input
                  value={aiSettings.model === 'custom' ? '' : aiSettings.model}
                  onChange={(e) => setAISettings({ model: e.target.value })}
                  placeholder="مثلا: gpt-3.5-turbo"
                  className="text-sm"
                />
              </div>
            )}

            <Separator />

            {/* API Key */}
            {needsApiKey && (
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-1.5">
                  <Key className="h-3.5 w-3.5" />
                  کلید API
                </Label>
                <div className="relative">
                  <Input
                    type={showApiKey ? 'text' : 'password'}
                    value={aiSettings.apiKey}
                    onChange={(e) => setAISettings({ apiKey: e.target.value })}
                    placeholder={
                      aiSettings.provider === 'openai'
                        ? 'sk-...'
                        : aiSettings.provider === 'gemini'
                        ? 'AIza...'
                        : aiSettings.provider === 'claude'
                        ? 'sk-ant-...'
                        : 'کلید API...'
                    }
                    className="pr-10 text-sm font-mono"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute left-1 top-1/2 -translate-y-1/2 h-7 w-7"
                    onClick={() => setShowApiKey(!showApiKey)}
                  >
                    {showApiKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </Button>
                </div>
                {!aiSettings.apiKey && (
                  <p className="text-xs text-amber-600 flex items-start gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    بدون کلید API، امکان اتصال به {currentProviderConfig?.name} وجود ندارد.
                  </p>
                )}
              </div>
            )}

            {/* Base URL (for custom provider) */}
            {(aiSettings.provider === 'custom' || aiSettings.provider === 'openai') && needsApiKey && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">آدرس سرور (Base URL)</Label>
                <Input
                  value={aiSettings.baseUrl}
                  onChange={(e) => setAISettings({ baseUrl: e.target.value })}
                  placeholder={currentProviderConfig?.baseUrl || 'https://api.example.com/v1'}
                  className="text-sm font-mono"
                  dir="ltr"
                />
                <p className="text-xs text-muted-foreground">
                  برای استفاده از سرورهای جایگزین یا پروکسی، آدرس را تغییر دهید.
                </p>
              </div>
            )}

            {/* Test Connection */}
            {(isZAI || aiSettings.apiKey) && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleTestConnection}
                  disabled={testStatus === 'testing'}
                  className="text-xs"
                >
                  {testStatus === 'testing' ? (
                    <>
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent ml-1" />
                      در حال تست...
                    </>
                  ) : testStatus === 'success' ? (
                    <>
                      <CheckCircle className="h-3.5 w-3.5 ml-1 text-green-500" />
                      اتصال برقرار
                    </>
                  ) : testStatus === 'error' ? (
                    <>
                      <AlertCircle className="h-3.5 w-3.5 ml-1 text-red-500" />
                      خطا در اتصال
                    </>
                  ) : (
                    'تست اتصال'
                  )}
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Advanced Tab */}
          <TabsContent value="advanced" className="space-y-4 mt-4">
            {/* Temperature */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">دمای تولید (Temperature)</Label>
                <span className="text-sm text-muted-foreground font-mono">{aiSettings.temperature.toFixed(1)}</span>
              </div>
              <Slider
                value={[aiSettings.temperature]}
                onValueChange={([val]) => setAISettings({ temperature: val })}
                min={0}
                max={1}
                step={0.1}
                className="w-full"
              />
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>دقیق (۰)</span>
                <span>خلاقانه (۱)</span>
              </div>
            </div>

            {/* Max Tokens */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">حداکثر توکن‌ها</Label>
              <Input
                type="number"
                value={aiSettings.maxTokens}
                onChange={(e) => setAISettings({ maxTokens: parseInt(e.target.value) || 2000 })}
                min={100}
                max={8000}
                className="text-sm"
              />
              <p className="text-xs text-muted-foreground">
                تعداد حداکثر توکن‌های تولیدی. بیشتر = متن بلندتر.
              </p>
            </div>

            {/* Translation Target Language */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">زبان هدف ترجمه</Label>
              <Select
                value={aiSettings.translateTargetLang}
                onValueChange={(val) => setAISettings({ translateTargetLang: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectItem value="en">انگلیسی</SelectItem>
                  <SelectItem value="fa">فارسی</SelectItem>
                  <SelectItem value="ar">عربی</SelectItem>
                  <SelectItem value="fr">فرانسوی</SelectItem>
                  <SelectItem value="de">آلمانی</SelectItem>
                  <SelectItem value="es">اسپانیایی</SelectItem>
                  <SelectItem value="tr">ترکی</SelectItem>
                  <SelectItem value="ru">روسی</SelectItem>
                  <SelectItem value="zh">چینی</SelectItem>
                  <SelectItem value="ja">ژاپنی</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          {/* Actions Tab */}
          <TabsContent value="actions" className="mt-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground mb-3">
                عملیات‌های موجود هوش مصنوعی روی متن انتخاب‌شده:
              </p>
              {Object.entries(AI_ACTION_LABELS).map(([key, val]) => (
                <div
                  key={key}
                  className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div>
                    <span className="text-sm font-medium">{val.label}</span>
                    <span className="text-xs text-muted-foreground mr-2">— {val.description}</span>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={resetAISettings}
            className="text-xs"
          >
            بازنشانی
          </Button>
          <Button size="sm" onClick={() => setAISettingsOpen(false)} className="text-xs">
            ذخیره و بستن
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
