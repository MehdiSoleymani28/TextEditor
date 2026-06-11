# مستند فنی ادیتور متن پیشرفته (Next Rich Text Editor)

## نسخه

1.1

## وضعیت

Draft – Ready For Development

## پروژه

طراحی و توسعه ادیتور متن پیشرفته

## فناوری پایه

Next.js App Router

## مخاطب

تیم توسعه نرم‌افزار

---

# 1. مقدمه

هدف از این پروژه توسعه یک Rich Text Editor مدرن، توسعه‌پذیر و مستقل از پلتفرم است.

این ادیتور علاوه بر امکانات استاندارد ویرایش متن، دارای ویژگی‌های زیر خواهد بود:

* Layout Builder چندستونی
* مدیریت رسانه
* قابلیت‌های هوش مصنوعی
* پشتیبانی کامل از RTL/LTR
* خروجی HTML استاندارد
* قابلیت رندر بدون جاوااسکریپت
* قابلیت توسعه Nodeهای سفارشی

---

# 2. اهداف معماری

## اهداف اصلی

* استقلال خروجی از ادیتور
* توسعه‌پذیری بلندمدت
* قابلیت استفاده در CMS
* سازگاری کامل با موبایل
* پشتیبانی از Server Side Rendering
* امکان اتصال به هر سرویس AI

---

# 3. پشته فناوری

| بخش              | فناوری                |
| ---------------- | --------------------- |
| Framework        | Next.js 15 App Router |
| Editor Engine    | Tiptap                |
| Core Engine      | ProseMirror           |
| Styling          | Tailwind CSS          |
| UI Components    | Shadcn UI             |
| State Management | Zustand               |
| Icons            | Lucide React          |
| Validation       | Zod                   |
| Sanitization     | DOMPurify             |
| Drag & Drop      | dnd-kit               |
| AI Integration   | Provider Pattern      |
| Upload Service   | S3 Compatible Storage |

---

# 4. ساختار پروژه

```text
src/
├── app/
│   ├── editor/
│   ├── render/
│   └── api/
│       └── ai/
│
├── components/
│   └── editor/
│       ├── EditorWrapper.tsx
│       ├── MainToolbar.tsx
│       ├── BubbleMenu.tsx
│       ├── SlashCommand.tsx
│       ├── extensions/
│       │   ├── ColumnsNode.ts
│       │   ├── AIBlock.ts
│       │   ├── CalloutNode.ts
│       │   └── DirectionNode.ts
│       │
│       ├── modals/
│       └── ui/
│
├── services/
│   ├── ai/
│   ├── upload/
│   └── sanitizer/
│
├── store/
│
└── types/
```

---

# 5. مدل داده

## اصل طراحی

HTML صرفاً خروجی نهایی است.

منبع اصلی داده باید JSON باشد.

---

## نمونه ساختار سند

```json
{
  "type": "doc",
  "content": []
}
```

---

## نمونه Node چندستونی

```json
{
  "type": "columns",
  "attrs": {
    "count": 3
  },
  "content": [
    {
      "type": "column"
    },
    {
      "type": "column"
    },
    {
      "type": "column"
    }
  ]
}
```

---

## مزایا

* Undo/Redo پایدار
* Export آسان
* Import آسان
* Version Control
* قابلیت Collaboration آینده

---

# 6. ویژگی‌های پایه

## Typography

* H1-H6
* Paragraph
* Bold
* Italic
* Underline
* Strike
* Blockquote

---

## رنگ و Highlight

* Text Color
* Background Highlight
* Custom Color Picker

---

## لینک

* Internal Link
* External Link
* Open In New Tab

---

## جهت متن

پشتیبانی کامل:

```html
dir="rtl"
dir="ltr"
```

---

# 7. Bubble Menu

نمایش هنگام انتخاب متن

## عملیات

* Bold
* Italic
* Underline
* Color
* Highlight
* Link
* AI Action

---

# 8. Slash Commands

با تایپ:

```text
/
```

منوی سریع نمایش داده می‌شود.

## آیتم‌ها

* Heading
* Image
* Video
* Columns
* Code Block
* Callout
* AI Block
* Divider

---

# 9. سیستم چندستونی

## قابلیت‌ها

* 2 ستون
* 3 ستون
* 4 ستون
* 6 ستون

---

## عملیات

* افزودن ستون
* حذف ستون
* جابجایی ستون
* تغییر اندازه ستون

---

## Drag & Drop

کتابخانه:

```text
dnd-kit
```

---

## خروجی HTML

```html
<div class="grid grid-cols-1 md:grid-cols-3 gap-4"
data-type="multi-column">

</div>
```

---

# 10. مدیریت رسانه

## تصاویر

پشتیبانی از:

* Upload
* Gallery
* Drag & Drop
* Resize
* Crop

---

## ویدئو

پشتیبانی از:

* Upload
* URL
* Internal Storage

---

## بهینه‌سازی

* Lazy Loading
* Responsive Images
* WebP Conversion

---

# 11. Code Block

پشتیبانی از:

* HTML
* CSS
* JS
* TS
* JSON
* SQL

---

# 12. Callout Block

انواع:

* Info
* Warning
* Success
* Error

---

# 13. هوش مصنوعی

## معماری

```text
AI Provider
├── OpenAI
├── Gemini
├── Claude
└── Local LLM
```

---

## فرایند

1. انتخاب متن
2. انتخاب عملیات
3. ارسال درخواست
4. دریافت پاسخ
5. جایگزینی محتوا

---

## عملیات AI

* Rewrite
* Summarize
* Translate
* Expand
* Shorten
* Improve Tone

---

## Streaming

الزامی

برای جلوگیری از انتظار طولانی

---

## Retry

حداکثر 3 بار

---

## Logging

ثبت:

* Prompt
* Response Time
* Error

---

# 14. ذخیره‌سازی

## داده اصلی

```json
Document JSON
```

---

## داده ثانویه

```html
Rendered HTML
```

---

## مزیت

جلوگیری از وابستگی به نسخه‌های آینده ادیتور

---

# 15. Versioning

هر ذخیره‌سازی یک Revision ایجاد می‌کند.

## وضعیت‌ها

```text
Draft
Published
Archived
```

---

## قابلیت‌ها

* Restore Revision
* Compare Revision
* History Viewer

---

# 16. سطح دسترسی

## نقش‌ها

### Admin

دسترسی کامل

### Editor

ویرایش محتوا

### Author

ایجاد محتوا

### Viewer

مشاهده محتوا

---

## محدودیت‌ها

| قابلیت         | Admin | Editor | Author | Viewer |
| -------------- | ----- | ------ | ------ | ------ |
| AI             | ✔     | ✔      | ✔      | ✖      |
| Layout Builder | ✔     | ✔      | ✔      | ✖      |
| HTML Raw       | ✔     | ✖      | ✖      | ✖      |

---

# 17. امنیت

## Sanitization

Whitelist فقط شامل:

```text
div
p
span
h1-h6
blockquote
img
video
pre
code
ul
ol
li
```

---

## حذف کامل

```text
script
iframe
embed
object
```

---

## XSS Protection

DOMPurify

---

# 18. خروجی نهایی

```tsx
<div
  className="prose prose-custom"
  dangerouslySetInnerHTML={{
    __html: cleanHtmlContent
  }}
/>
```

---

# 19. QA

## Responsive Layout

بررسی در:

* Mobile
* Tablet
* Desktop

---

## RTL/LTR

تست محتوای فارسی و انگلیسی

---

## Undo / Redo

حداقل 100 عملیات متوالی

---

## Drag & Drop

بررسی ساختار ستون‌ها پس از جابجایی

---

## AI

* Timeout
* Retry
* Streaming

---

## Security

* XSS
* Invalid HTML
* Broken Layout

---

# 20. نسخه‌های آینده

## V2

* Real Time Collaboration
* Comment System
* Mentions
* Table Builder
* Template Library
* Reusable Blocks

## V3

* Notion Style Database
* Nested Layout
* Page Linking
* Offline Editing
* Local AI Models

```
```
