"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Globe,
  KeyRound,
  Loader2,
  Play,
  Search,
  Server,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import api from "@/lib/api";
import Select from "@/components/ui/Select";
import { toast } from "@/components/ui/Toast";

type HttpMethod = "GET" | "POST";
type ResponseFormat = "json" | "csv" | "tsv" | "ndjson";
type ApiCategory =
  | "all"
  | "products"
  | "categories"
  | "guides"
  | "vouchers"
  | "chatbot"
  | "settings";

interface ApiParamSpec {
  name: string;
  location: "Path" | "Query" | "Body";
  type: string;
  required: boolean;
  defaultValue?: string;
  description: string;
}

interface ApiErrorSpec {
  status: number;
  title: string;
  body: string;
}

interface PublicApiEndpoint {
  id: string;
  category: Exclude<ApiCategory, "all">;
  method: HttpMethod;
  path: string;
  title: string;
  description: string;
  params: ApiParamSpec[];
  requestBodyExample?: string;
  successStatus: number;
  successExample: string;
  errors: ApiErrorSpec[];
  testPath?: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://localhost:7094";

const CATEGORY_LABELS: { key: ApiCategory; label: string }[] = [
  { key: "all", label: "Tất cả API" },
  { key: "products", label: "Sản phẩm" },
  { key: "categories", label: "Danh mục" },
  { key: "guides", label: "Cẩm nang & Tri thức" },
  { key: "vouchers", label: "Voucher" },
  { key: "chatbot", label: "Chatbot AI" },
  { key: "settings", label: "Cấu hình công khai" },
];

const GLOBAL_ERROR_CODES: { status: number; badge: string; name: string; desc: string }[] = [
  {
    status: 200,
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    name: "200 OK",
    desc: "Yêu cầu thành công, dữ liệu JSON trả về theo đúng schema của endpoint.",
  },
  {
    status: 400,
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    name: "400 Bad Request",
    desc: "Tham số hoặc dữ liệu truyền vào không hợp lệ / thiếu trường bắt buộc.",
  },
  {
    status: 404,
    badge: "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
    name: "404 Not Found",
    desc: "Không tìm thấy tài nguyên theo ID hoặc mã code được truyền vào.",
  },
  {
    status: 429,
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
    name: "429 Too Many Requests",
    desc: "Vượt quá giới hạn Token Bucket Rate Limit của hệ thống, vui lòng thử lại sau.",
  },
  {
    status: 500,
    badge: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
    name: "500 Internal Server Error",
    desc: "Lỗi xử lý nội bộ máy chủ (GlobalExceptionMiddleware trả về JSON chuẩn).",
  },
];

const PUBLIC_APIS: PublicApiEndpoint[] = [
  {
    id: "products-list",
    category: "products",
    method: "GET",
    path: "/api/products",
    title: "Lấy danh sách sản phẩm",
    description:
      "Trả về danh sách sản phẩm đang kinh doanh kèm biến thể giá, ảnh chính và album 4 ảnh từ bảng ProductImages.",
    testPath: "/api/products?limit=3",
    params: [
      {
        name: "categoryId",
        location: "Query",
        type: "Guid (UUID) | null",
        required: false,
        defaultValue: "null",
        description: "Lọc theo ID danh mục vật tư.",
      },
      {
        name: "keyword",
        location: "Query",
        type: "string | null",
        required: false,
        defaultValue: "null",
        description: "Từ khóa tìm kiếm theo tên hoặc mô tả sản phẩm.",
      },
      {
        name: "isFeatured",
        location: "Query",
        type: "boolean | null",
        required: false,
        defaultValue: "null",
        description: "true để chỉ lấy sản phẩm nổi bật.",
      },
      {
        name: "limit",
        location: "Query",
        type: "int (number)",
        required: false,
        defaultValue: "60",
        description: "Số lượng sản phẩm tối đa trả về.",
      },
    ],
    successStatus: 200,
    successExample: `[
  {
    "id": "01941f29-7c00-7011-9dac-c2c6fb65589d",
    "name": "Đất sạch hữu cơ Namix 20L",
    "categoryId": "01941f29-7c00-7001-...",
    "categoryName": "Đất trồng & Giá thể",
    "description": "Đất sạch giàu dinh dưỡng, tơi xốp...",
    "usageInstruction": "Đổ trực tiếp vào chậu, tưới ẩm...",
    "imageUrl": "https://res.cloudinary.com/diydtrqcf/image/upload/...",
    "images": [
      "https://res.cloudinary.com/.../img1.jpg",
      "https://res.cloudinary.com/.../img2.jpg"
    ],
    "price": 85000,
    "originalPrice": 99000,
    "isFeatured": true,
    "variants": [
      {
        "id": "...",
        "variantName": "Bao 20 Lít",
        "sku": "NAMIX-20L",
        "price": 85000,
        "originalPrice": 99000,
        "stockQuantity": 120
      }
    ]
  }
]`,
    errors: [
      {
        status: 400,
        title: "Sai định dạng Query (ví dụ categoryId không phải GUID)",
        body: `{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "categoryId": ["The value 'abc' is not valid."]
  }
}`,
      },
    ],
  },
  {
    id: "products-featured",
    category: "products",
    method: "GET",
    path: "/api/products/featured",
    title: "Lấy sản phẩm nổi bật / bán chạy",
    description: "Trả về danh sách sản phẩm được đánh dấu nổi bật để hiển thị trang chủ hoặc widget ngoài.",
    testPath: "/api/products/featured?limit=4",
    params: [
      {
        name: "limit",
        location: "Query",
        type: "int (number)",
        required: false,
        defaultValue: "8",
        description: "Số lượng sản phẩm nổi bật tối đa.",
      },
    ],
    successStatus: 200,
    successExample: `[
  {
    "id": "01941f29-7c00-7011-9dac-c2c6fb65589d",
    "name": "Hạt giống Cà chua bi lùn F1",
    "price": 32000,
    "imageUrl": "https://res.cloudinary.com/...",
    "images": ["..."],
    "isFeatured": true
  }
]`,
    errors: [
      {
        status: 429,
        title: "Vượt quá Rate Limit",
        body: `{ "status": 429, "message": "Quá nhiều yêu cầu, vui lòng thử lại sau." }`,
      },
    ],
  },
  {
    id: "products-detail",
    category: "products",
    method: "GET",
    path: "/api/products/{id}",
    title: "Chi tiết sản phẩm theo ID",
    description: "Lấy đầy đủ thông tin sản phẩm, album ảnh, hướng dẫn sử dụng và danh sách biến thể.",
    params: [
      {
        name: "id",
        location: "Path",
        type: "Guid (UUID)",
        required: true,
        description: "Mã định danh GUID của sản phẩm.",
      },
    ],
    successStatus: 200,
    successExample: `{
  "id": "01941f29-7c00-7011-9dac-c2c6fb65589d",
  "name": "Đất sạch hữu cơ Namix 20L",
  "categoryName": "Đất trồng & Giá thể",
  "price": 85000,
  "images": ["https://res.cloudinary.com/..."],
  "variants": [...]
}`,
    errors: [
      {
        status: 404,
        title: "Không tìm thấy sản phẩm",
        body: `{
  "message": "Không tìm thấy sản phẩm."
}`,
      },
    ],
  },
  {
    id: "products-reviews-get",
    category: "products",
    method: "GET",
    path: "/api/products/{id}/reviews",
    title: "Lấy danh sách đánh giá sản phẩm",
    description: "Trả về các đánh giá (số sao, bình luận, tên khách hàng, thời gian) của một sản phẩm.",
    params: [
      {
        name: "id",
        location: "Path",
        type: "Guid (UUID)",
        required: true,
        description: "GUID sản phẩm cần xem đánh giá.",
      },
    ],
    successStatus: 200,
    successExample: `[
  {
    "id": "0194...",
    "userName": "Nguyễn Minh Anh",
    "rating": 5,
    "comment": "Đất tơi xốp, cây lên rễ rất khỏe!",
    "createdAt": "2026-11-10T08:30:00Z"
  }
]`,
    errors: [],
  },
  {
    id: "products-reviews-post",
    category: "products",
    method: "POST",
    path: "/api/products/{id}/reviews",
    title: "Gửi đánh giá sản phẩm",
    description: "Tạo đánh giá mới (1-5 sao + nhận xét) cho sản phẩm.",
    params: [
      {
        name: "id",
        location: "Path",
        type: "Guid (UUID)",
        required: true,
        description: "GUID sản phẩm được đánh giá.",
      },
      {
        name: "userName",
        location: "Body",
        type: "string",
        required: true,
        description: "Tên người đánh giá.",
      },
      {
        name: "rating",
        location: "Body",
        type: "int (1..5)",
        required: true,
        description: "Điểm đánh giá từ 1 đến 5 sao.",
      },
      {
        name: "comment",
        location: "Body",
        type: "string",
        required: true,
        description: "Nội dung nhận xét (không được rỗng).",
      },
    ],
    requestBodyExample: `{
  "userName": "Trần Văn Nam",
  "rating": 5,
  "comment": "Giao hàng nhanh, cây khỏe đẹp."
}`,
    successStatus: 200,
    successExample: `{
  "id": "0194...",
  "userName": "Trần Văn Nam",
  "rating": 5,
  "comment": "Giao hàng nhanh, cây khỏe đẹp.",
  "createdAt": "2026-11-23T15:00:00Z"
}`,
    errors: [
      {
        status: 400,
        title: "Thiếu nội dung nhận xét",
        body: `{
  "message": "Nội dung nhận xét không được để trống."
}`,
      },
    ],
  },
  {
    id: "categories-list",
    category: "categories",
    method: "GET",
    path: "/api/categories",
    title: "Lấy danh sách danh mục vật tư",
    description: "Trả về cây danh mục sản phẩm (bao gồm ParentId để dựng phân cấp cha - con).",
    testPath: "/api/categories",
    params: [
      {
        name: "keyword",
        location: "Query",
        type: "string | null",
        required: false,
        defaultValue: "null",
        description: "Từ khóa lọc theo tên danh mục.",
      },
    ],
    successStatus: 200,
    successExample: `[
  {
    "id": "01941f29-7c00-7001-...",
    "name": "Đất trồng & Giá thể",
    "parentId": null
  }
]`,
    errors: [],
  },
  {
    id: "categories-detail",
    category: "categories",
    method: "GET",
    path: "/api/categories/{id}",
    title: "Chi tiết danh mục theo ID",
    description: "Lấy thông tin một danh mục theo GUID.",
    params: [
      {
        name: "id",
        location: "Path",
        type: "Guid (UUID)",
        required: true,
        description: "GUID danh mục.",
      },
    ],
    successStatus: 200,
    successExample: `{
  "id": "01941f29-7c00-7001-...",
  "name": "Đất trồng & Giá thể",
  "parentId": null
}`,
    errors: [
      {
        status: 404,
        title: "Không tìm thấy danh mục",
        body: `(404 Not Found - empty body)`,
      },
    ],
  },
  {
    id: "guides-list",
    category: "guides",
    method: "GET",
    path: "/api/guides",
    title: "Lấy danh sách Cẩm nang / Tài liệu tri thức",
    description: "Trả về các bài viết kỹ thuật trồng trọt từ bảng KnowledgeBases (ResponseObject wrapper).",
    testPath: "/api/guides",
    params: [
      {
        name: "category",
        location: "Query",
        type: "string | null",
        required: false,
        defaultValue: "null",
        description: "Chủ đề bài viết (bỏ qua hoặc 'all' để lấy tất cả).",
      },
      {
        name: "keyword",
        location: "Query",
        type: "string | null",
        required: false,
        defaultValue: "null",
        description: "Từ khóa tìm kiếm trong tiêu đề, chủ đề, nội dung.",
      },
    ],
    successStatus: 200,
    successExample: `{
  "status": 200,
  "message": "Lấy danh sách cẩm nang kỹ thuật gieo trồng thành công.",
  "data": [
    {
      "id": "0194...",
      "title": "Cách khắc phục cây Monstera bị vàng lá, thối rễ",
      "category": "Kiểng lá",
      "summary": "...",
      "content": "..."
    }
  ]
}`,
    errors: [],
  },
  {
    id: "guides-detail",
    category: "guides",
    method: "GET",
    path: "/api/guides/{id}",
    title: "Chi tiết bài viết Cẩm nang",
    description: "Lấy nội dung chi tiết một bài viết trong Cẩm nang theo GUID.",
    params: [
      {
        name: "id",
        location: "Path",
        type: "Guid (UUID)",
        required: true,
        description: "GUID bài viết.",
      },
    ],
    successStatus: 200,
    successExample: `{
  "status": 200,
  "message": "Lấy chi tiết cẩm nang thành công.",
  "data": {
    "id": "0194...",
    "title": "Cách khắc phục cây Monstera bị vàng lá",
    "content": "..."
  }
}`,
    errors: [
      {
        status: 404,
        title: "Không tìm thấy bài viết",
        body: `{
  "status": 404,
  "message": "Không tìm thấy bài viết cẩm nang.",
  "data": null
}`,
      },
    ],
  },
  {
    id: "vouchers-list",
    category: "vouchers",
    method: "GET",
    path: "/api/vouchers",
    title: "Lấy danh sách mã giảm giá (Voucher)",
    description: "Trả về các mã giảm giá đang hoạt động để khách hàng/đối tác tra cứu.",
    testPath: "/api/vouchers",
    params: [
      {
        name: "discountType",
        location: "Query",
        type: "string | null",
        required: false,
        description: "'Percent' hoặc 'Fixed'.",
      },
      {
        name: "keyword",
        location: "Query",
        type: "string | null",
        required: false,
        description: "Tìm kiếm theo mã voucher.",
      },
    ],
    successStatus: 200,
    successExample: `{
  "status": 200,
  "message": "Lấy danh sách mã giảm giá thành công.",
  "data": [
    {
      "id": "0194...",
      "code": "GARDEN10",
      "discountType": "Percent",
      "discountValue": 10,
      "minOrderValue": 200000,
      "maxDiscountValue": 50000,
      "isExpired": false
    }
  ]
}`,
    errors: [],
  },
  {
    id: "vouchers-code",
    category: "vouchers",
    method: "GET",
    path: "/api/vouchers/{code}",
    title: "Kiểm tra Voucher theo mã Code",
    description: "Tra cứu điều kiện áp dụng, mức giảm và hạn sử dụng của một mã giảm giá.",
    params: [
      {
        name: "code",
        location: "Path",
        type: "string",
        required: true,
        description: "Mã voucher (ví dụ: GARDEN10).",
      },
    ],
    successStatus: 200,
    successExample: `{
  "status": 200,
  "message": "Lấy thông tin voucher thành công.",
  "data": {
    "code": "GARDEN10",
    "discountType": "Percent",
    "discountValue": 10,
    "minOrderValue": 200000
  }
}`,
    errors: [
      {
        status: 404,
        title: "Mã voucher không tồn tại",
        body: `{
  "status": 404,
  "message": "Không tìm thấy mã giảm giá.",
  "data": null
}`,
      },
    ],
  },
  {
    id: "chatbot-ask",
    category: "chatbot",
    method: "POST",
    path: "/api/chatbot/ask",
    title: "Hỏi đáp Trợ lý Cây Trồng AI (JSON)",
    description:
      "Gửi câu hỏi tới AI. Hệ thống ưu tiên tìm Cẩm nang & sản phẩm nội bộ; chỉ gọi Google Search khi Cẩm nang không có và enableWebSearch = true.",
    params: [
      {
        name: "message",
        location: "Body",
        type: "string",
        required: true,
        description: "Câu hỏi của người dùng.",
      },
      {
        name: "sessionToken",
        location: "Body",
        type: "string | null",
        required: false,
        description: "Token phiên hội thoại để gom lịch sử.",
      },
      {
        name: "history",
        location: "Body",
        type: "Array<{ role, content }>",
        required: false,
        defaultValue: "[]",
        description: "Lịch sử tối đa 6 tin nhắn gần nhất.",
      },
      {
        name: "enableWebSearch",
        location: "Body",
        type: "boolean | null",
        required: false,
        defaultValue: "true",
        description: "Cho phép fallback ra Google Search khi Cẩm nang không có.",
      },
    ],
    requestBodyExample: `{
  "message": "Cây Monstera bị vàng lá phải làm sao?",
  "sessionToken": "dev-test-session-01",
  "enableWebSearch": true,
  "history": []
}`,
    successStatus: 200,
    successExample: `{
  "reply": "Dưới đây là hướng dẫn xử lý Monstera bị vàng lá...",
  "sources": [
    {
      "type": "document",
      "title": "Cách khắc phục cây Monstera bị vàng lá",
      "snippet": "...",
      "url": "/guides?id=..."
    }
  ],
  "recommendedProducts": [
    {
      "id": "...",
      "name": "Đất sạch hữu cơ Namix 20L",
      "price": 85000,
      "imageUrl": "https://res.cloudinary.com/..."
    }
  ],
  "usedInternalKnowledge": true,
  "usedGoogleSearch": false,
  "suggestedFollowUps": ["..."]
}`,
    errors: [
      {
        status: 400,
        title: "Câu hỏi rỗng",
        body: `{
  "message": "Nội dung câu hỏi không được để trống."
}`,
      },
    ],
  },
  {
    id: "chatbot-stream",
    category: "chatbot",
    method: "POST",
    path: "/api/chatbot/ask-stream",
    title: "Hỏi đáp Trợ lý AI dạng Streaming (SSE)",
    description:
      "Trả lời theo luồng Server-Sent Events (text/event-stream). Mỗi sự kiện có type='chunk' (text từng phần) và kết thúc bằng type='done' kèm sources & recommendedProducts.",
    params: [
      {
        name: "message",
        location: "Body",
        type: "string",
        required: true,
        description: "Câu hỏi của người dùng.",
      },
      {
        name: "sessionToken",
        location: "Body",
        type: "string | null",
        required: false,
        description: "Token phiên hội thoại.",
      },
      {
        name: "enableWebSearch",
        location: "Body",
        type: "boolean | null",
        required: false,
        defaultValue: "true",
        description: "Bật/tắt tìm kiếm Internet khi Cẩm nang không có.",
      },
    ],
    requestBodyExample: `{
  "message": "Cách ươm hạt giống cà chua bi?",
  "enableWebSearch": true
}`,
    successStatus: 200,
    successExample: `data: {"type":"chunk","text":"Để ươm hạt cà chua bi..."}

data: {"type":"done","sources":[...],"recommendedProducts":[...],"usedInternalKnowledge":true,"usedGoogleSearch":false}`,
    errors: [
      {
        status: 400,
        title: "Câu hỏi rỗng (Plain text)",
        body: `Nội dung câu hỏi không được để trống.`,
      },
    ],
  },
  {
    id: "chatbot-knowledge",
    category: "chatbot",
    method: "GET",
    path: "/api/chatbot/knowledge",
    title: "Lấy dữ liệu tri thức nội bộ AI",
    description: "Truy xuất các tài liệu tri thức đang kích hoạt dùng cho RAG của Chatbot.",
    testPath: "/api/chatbot/knowledge",
    params: [
      {
        name: "category",
        location: "Query",
        type: "string | null",
        required: false,
        description: "Lọc theo chủ đề tri thức.",
      },
      {
        name: "keyword",
        location: "Query",
        type: "string | null",
        required: false,
        description: "Tìm kiếm theo từ khóa.",
      },
    ],
    successStatus: 200,
    successExample: `[
  {
    "id": "0194...",
    "title": "Kỹ thuật ươm mầm hạt giống rau ăn quả",
    "content": "...",
    "category": "Hạt giống",
    "source": "Gardeners",
    "isActive": true
  }
]`,
    errors: [],
  },
  {
    id: "chatbot-prompts",
    category: "chatbot",
    method: "GET",
    path: "/api/chatbot/quick-prompts",
    title: "Lấy danh sách câu hỏi gợi ý nhanh",
    description: "Trả về các câu hỏi mẫu hiển thị trên widget Chatbot.",
    testPath: "/api/chatbot/quick-prompts",
    params: [],
    successStatus: 200,
    successExample: `[
  {
    "text": "Cây Monstera bị vàng lá, thối rễ phải làm sao?",
    "category": "Kiểng lá"
  }
]`,
    errors: [],
  },
  {
    id: "settings-public",
    category: "settings",
    method: "GET",
    path: "/api/system-settings/public",
    title: "Lấy cấu hình công khai của hệ thống",
    description:
      "Trả về các cấu hình giao diện, banner, cờ tính năng (maintenanceMode, chatbotEnabled, developerModeEnabled, oauth...), phí ship và cấu hình Cloudinary công khai (không chứa Secret Key).",
    testPath: "/api/system-settings/public",
    params: [],
    successStatus: 200,
    successExample: `{
  "themeColor": "emerald",
  "themeMode": "system",
  "maintenanceMode": false,
  "allowRegistration": true,
  "chatbotEnabled": true,
  "developerModeEnabled": true,
  "freeshipThreshold": 300000,
  "defaultShippingFee": 30000,
  "cloudinaryCloudName": "diydtrqcf",
  "cloudinaryUploadPreset": "ml_default"
}`,
    errors: [],
  },
  {
    id: "settings-announcements",
    category: "settings",
    method: "GET",
    path: "/api/system-settings/announcements",
    title: "Lấy danh sách thông báo đầu trang",
    description: "Trả về mảng chuỗi thông báo chạy trên thanh Header.",
    testPath: "/api/system-settings/announcements",
    params: [],
    successStatus: 200,
    successExample: `[
  "Miễn phí vận chuyển cho đơn từ 300.000₫",
  "Tặng gói hạt giống F1 cho đơn đầu tiên"
]`,
    errors: [],
  },
  {
    id: "settings-company",
    category: "settings",
    method: "GET",
    path: "/api/system-settings/company-info",
    title: "Lấy thông tin doanh nghiệp / cửa hàng",
    description: "Trả về tên thương hiệu, hotline, email, địa chỉ và giờ mở cửa.",
    testPath: "/api/system-settings/company-info",
    params: [],
    successStatus: 200,
    successExample: `{
  "brandName": "Gardeners",
  "brandTagline": "Nông Nghiệp Xanh",
  "hotline": "1900 8888",
  "email": "hotro@gardeners.vn",
  "address": "Quận 7, TP. Hồ Chí Minh"
}`,
    errors: [],
  },
  {
    id: "settings-shipping",
    category: "settings",
    method: "GET",
    path: "/api/system-settings/shipping-config",
    title: "Lấy cấu hình vận chuyển",
    description: "Trả về ngưỡng miễn phí vận chuyển, phí giao chuẩn và phụ phí hỏa tốc.",
    testPath: "/api/system-settings/shipping-config",
    params: [],
    successStatus: 200,
    successExample: `{
  "freeShippingThreshold": 300000,
  "standardShippingFee": 30000,
  "expressShippingSurcharge": 25000,
  "defaultDiscountPercent": 10
}`,
    errors: [],
  },
];

export default function AdminDeveloperView({
  isAdminView = true,
}: {
  isAdminView?: boolean;
} = {}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ApiCategory>("all");
  const [methodFilter, setMethodFilter] = useState<"ALL" | HttpMethod>("ALL");
  const [responseFormat, setResponseFormat] = useState<ResponseFormat>("json");
  const [testApiKey, setTestApiKey] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    "products-list": true,
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<
    Record<
      string,
      {
        loading: boolean;
        status?: number;
        durationMs?: number;
        contentType?: string;
        sizeBytes?: number;
        body?: string;
      }
    >
  >({});

  const filteredApis = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PUBLIC_APIS.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (methodFilter !== "ALL" && item.method !== methodFilter) return false;
      if (!q) return true;
      return (
        item.path.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [search, category, methodFilter]);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success("Đã sao chép", "Nội dung đã được sao chép vào clipboard.");
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = (open: boolean) => {
    const next: Record<string, boolean> = {};
    filteredApis.forEach((a) => {
      next[a.id] = open;
    });
    setExpandedIds(next);
  };

  const buildPathWithFormat = (basePath: string, format: ResponseFormat, method: HttpMethod) => {
    if (method !== "GET" || format === "json") return basePath;
    const sep = basePath.includes("?") ? "&" : "?";
    return `${basePath}${sep}format=${format}`;
  };

  const runLiveTest = async (endpoint: PublicApiEndpoint) => {
    const rawPath = endpoint.testPath || endpoint.path;
    if (rawPath.includes("{")) {
      toast.info("Cần tham số Path", "Endpoint này yêu cầu thay {id}/{code} bằng giá trị cụ thể.");
      return;
    }

    const targetPath = buildPathWithFormat(rawPath, responseFormat, endpoint.method);
    setTestResults((prev) => ({ ...prev, [endpoint.id]: { loading: true } }));
    const t0 = performance.now();
    try {
      const isTextFormat = responseFormat !== "json";
      const res = await api.get(targetPath, {
        responseType: isTextFormat ? "text" : "json",
        headers: testApiKey.trim() ? { "X-API-Key": testApiKey.trim() } : undefined,
      });
      const durationMs = Math.round(performance.now() - t0);
      const bodyStr =
        typeof res.data === "string" ? res.data : JSON.stringify(res.data, null, 2);
      const sizeBytes = new Blob([bodyStr]).size;
      const contentType =
        (res.headers?.["content-type"] as string | undefined) ||
        (isTextFormat ? responseFormat : "application/json");

      setTestResults((prev) => ({
        ...prev,
        [endpoint.id]: {
          loading: false,
          status: res.status,
          durationMs,
          contentType,
          sizeBytes,
          body: bodyStr,
        },
      }));
    } catch (err: any) {
      const durationMs = Math.round(performance.now() - t0);
      const errBody =
        typeof err?.response?.data === "string"
          ? err.response.data
          : JSON.stringify(err?.response?.data || { error: err?.message }, null, 2);
      setTestResults((prev) => ({
        ...prev,
        [endpoint.id]: {
          loading: false,
          status: err?.response?.status || 500,
          durationMs,
          sizeBytes: new Blob([errBody]).size,
          body: errBody,
        },
      }));
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Cổng Nhà phát triển — Tài liệu Public API</span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {PUBLIC_APIS.length} Endpoints
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Danh sách toàn bộ API công khai cho phép ứng dụng bên thứ 3 truy xuất dữ liệu từ Gardeners Store kèm kiểu tham số, JSON trả về và bảng mã lỗi chuẩn.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 px-3 py-2 rounded-xl">
            <Server className="w-4 h-4 text-emerald-600 shrink-0" />
            <div className="text-xs">
              <span className="text-zinc-400 mr-1.5">Base URL:</span>
              <code className="font-mono font-semibold text-zinc-800 dark:text-zinc-200">
                {API_BASE_URL}
              </code>
            </div>
            <button
              type="button"
              onClick={() => copyText("base-url", API_BASE_URL)}
              className="p-1.5 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
              title="Sao chép Base URL"
            >
              {copiedKey === "base-url" ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Search & Filters - tách 2 hàng rõ ràng để không bị rớt dòng */}
        <div className="space-y-3 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          {/* Hàng 1: Nhóm API */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {CATEGORY_LABELS.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  category === cat.key
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Hàng 2: Ô tìm kiếm + Method + Format + Mở/Thu gọn */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm đường dẫn hoặc mô tả API..."
                className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
              <div className="w-36 sm:w-40 shrink-0">
                <Select
                  size="sm"
                  searchable={false}
                  value={methodFilter}
                  onChange={(v) => setMethodFilter(v as "ALL" | HttpMethod)}
                  options={[
                    { value: "ALL", label: "Tất cả Method" },
                    { value: "GET", label: "GET" },
                    { value: "POST", label: "POST" },
                  ]}
                />
              </div>

              <div className="w-48 sm:w-56 shrink-0">
                <Select
                  size="sm"
                  searchable={false}
                  value={responseFormat}
                  onChange={(v) => setResponseFormat(v as ResponseFormat)}
                  options={[
                    { value: "json", label: "Format: JSON (Brotli/Gzip)" },
                    { value: "csv", label: "Format: CSV (?format=csv)" },
                    { value: "tsv", label: "Format: TSV (?format=tsv)" },
                    { value: "ndjson", label: "Format: NDJSON (?format=ndjson)" },
                  ]}
                />
              </div>

              <button
                type="button"
                onClick={() => expandAll(true)}
                className="px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer shrink-0"
              >
                Mở tất cả
              </button>
              <button
                type="button"
                onClick={() => expandAll(false)}
                className="px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer shrink-0"
              >
                Thu gọn
              </button>
            </div>
          </div>
          {/* Hàng 3: Tùy chọn truyền X-API-Key khi thử gọi API */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
            <span className="text-[11px] font-bold text-zinc-500 shrink-0">
              Header <code>X-API-Key</code> (tùy chọn):
            </span>
            <input
              value={testApiKey}
              onChange={(e) => setTestApiKey(e.target.value)}
              placeholder="Dán mã gdk_live_... để gọi thử theo hạn mức đối tác riêng"
              className="flex-1 px-3 py-1.5 rounded-xl text-xs font-mono bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
            {isAdminView && (
              <Link
                href="/admin?task=settings&section=apikeys"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60 shrink-0 transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Quản lý X-API-Key</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Global HTTP Status Reference */}
      <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span>Quy ước mã HTTP & Xử lý lỗi chung</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {GLOBAL_ERROR_CODES.map((code) => (
            <div
              key={code.status}
              className="p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 space-y-1"
            >
              <span className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-md ${code.badge}`}>
                {code.name}
              </span>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {code.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Endpoints List */}
      <div className="space-y-3">
        {filteredApis.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 p-10 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-center text-sm text-zinc-500">
            Không tìm thấy endpoint nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          filteredApis.map((ep) => {
            const isOpen = Boolean(expandedIds[ep.id]);
            const testState = testResults[ep.id];
            const pathWithFormat = buildPathWithFormat(
              ep.testPath || ep.path,
              responseFormat,
              ep.method
            );
            const fullUrl = `${API_BASE_URL}${pathWithFormat}`;
            const acceptHeader =
              responseFormat === "csv"
                ? "text/csv"
                : responseFormat === "tsv"
                ? "text/tab-separated-values"
                : responseFormat === "ndjson"
                ? "application/x-ndjson"
                : "application/json";
            const apiKeyCurlPart = testApiKey.trim()
              ? ` -H "X-API-Key: ${testApiKey.trim()}"`
              : "";
            const curlCmd =
              ep.method === "GET"
                ? `curl -X GET "${fullUrl}" --compressed -H "Accept: ${acceptHeader}"${apiKeyCurlPart}`
                : `curl -X POST "${fullUrl}" --compressed -H "Content-Type: application/json"${apiKeyCurlPart} -d '${(
                    ep.requestBodyExample || "{}"
                  ).replace(/\n\s*/g, " ")}'`;

            return (
              <div
                key={ep.id}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden"
              >
                {/* Row Header */}
                <button
                  type="button"
                  onClick={() => toggleExpand(ep.id)}
                  className="w-full px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                    )}
                    <span
                      className={`text-[11px] font-extrabold px-2.5 py-1 rounded-lg shrink-0 ${
                        ep.method === "GET"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                          : "bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300"
                      }`}
                    >
                      {ep.method}
                    </span>
                    <code className="text-xs sm:text-sm font-mono font-bold text-zinc-900 dark:text-zinc-100 truncate">
                      {ep.path}
                    </code>
                  </div>

                  <div className="flex items-center gap-2 pl-7 sm:pl-0 shrink-0">
                    <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
                      {ep.title}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                      <Globe className="w-3 h-3" />
                      Public
                    </span>
                  </div>
                </button>

                {/* Expanded Detail */}
                {isOpen && (
                  <div className="border-t border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 space-y-5 bg-zinc-50/40 dark:bg-zinc-950/30">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                        {ep.description}
                      </p>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => copyText(`curl-${ep.id}`, curlCmd)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 cursor-pointer"
                        >
                          {copiedKey === `curl-${ep.id}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Terminal className="w-3.5 h-3.5" />
                          )}
                          <span>Copy cURL</span>
                        </button>

                        {ep.method === "GET" && (
                          <button
                            type="button"
                            onClick={() => runLiveTest(ep)}
                            disabled={testState?.loading}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer disabled:opacity-60"
                          >
                            {testState?.loading ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Play className="w-3.5 h-3.5" />
                            )}
                            <span>Thử gọi API</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Input Parameters */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                        Tham số truyền vào (Input Parameters)
                      </h4>
                      {ep.params.length === 0 ? (
                        <p className="text-xs text-zinc-500 italic">
                          Không yêu cầu tham số đầu vào.
                        </p>
                      ) : (
                        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-zinc-50 dark:bg-zinc-800/70 text-zinc-500 dark:text-zinc-400">
                              <tr>
                                <th className="px-3 py-2 font-semibold">Tên trường</th>
                                <th className="px-3 py-2 font-semibold">Vị trí</th>
                                <th className="px-3 py-2 font-semibold">Kiểu dữ liệu</th>
                                <th className="px-3 py-2 font-semibold">Bắt buộc</th>
                                <th className="px-3 py-2 font-semibold">Mặc định & Mô tả</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                              {ep.params.map((p) => (
                                <tr key={`${ep.id}-${p.name}`}>
                                  <td className="px-3 py-2 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                                    {p.name}
                                  </td>
                                  <td className="px-3 py-2">
                                    <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[11px] font-medium">
                                      {p.location}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2 font-mono text-indigo-600 dark:text-indigo-400">
                                    {p.type}
                                  </td>
                                  <td className="px-3 py-2">
                                    {p.required ? (
                                      <span className="text-rose-600 font-bold">Bắt buộc</span>
                                    ) : (
                                      <span className="text-zinc-400">Tùy chọn</span>
                                    )}
                                  </td>
                                  <td className="px-3 py-2 text-zinc-600 dark:text-zinc-300">
                                    {p.defaultValue && (
                                      <code className="mr-1.5 px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[11px]">
                                        default: {p.defaultValue}
                                      </code>
                                    )}
                                    {p.description}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Request Body Example (if POST) */}
                    {ep.requestBodyExample && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                            Request Body mẫu (application/json)
                          </h4>
                          <button
                            type="button"
                            onClick={() => copyText(`req-${ep.id}`, ep.requestBodyExample!)}
                            className="text-[11px] text-indigo-600 hover:underline cursor-pointer"
                          >
                            {copiedKey === `req-${ep.id}` ? "Đã chép" : "Sao chép JSON"}
                          </button>
                        </div>
                        <pre className="p-3.5 rounded-xl bg-zinc-900 text-zinc-100 text-xs font-mono overflow-x-auto">
                          {ep.requestBodyExample}
                        </pre>
                      </div>
                    )}

                    {/* Success & Error Responses */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Success */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Trả về khi thành công ({ep.successStatus} OK)</span>
                          </h4>
                          <button
                            type="button"
                            onClick={() => copyText(`res-${ep.id}`, ep.successExample)}
                            className="text-[11px] text-emerald-600 hover:underline cursor-pointer"
                          >
                            {copiedKey === `res-${ep.id}` ? "Đã chép" : "Sao chép"}
                          </button>
                        </div>
                        <pre className="p-3.5 rounded-xl bg-zinc-900 text-emerald-200 text-xs font-mono overflow-x-auto max-h-72">
                          {ep.successExample}
                        </pre>
                      </div>

                      {/* Errors */}
                      <div className="space-y-1.5">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                          Mã lỗi & Phản hồi lỗi có thể gặp
                        </h4>
                        {ep.errors.length === 0 ? (
                          <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-500">
                            Endpoint này chỉ trả lỗi chung hệ thống như{" "}
                            <code>429 Too Many Requests</code> hoặc <code>500 Internal Server Error</code>.
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {ep.errors.map((err, idx) => (
                              <div key={idx} className="space-y-1">
                                <div className="flex items-center gap-2 text-xs">
                                  <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 font-bold">
                                    HTTP {err.status}
                                  </span>
                                  <span className="text-zinc-600 dark:text-zinc-300 font-medium">
                                    {err.title}
                                  </span>
                                </div>
                                <pre className="p-3 rounded-xl bg-zinc-900 text-rose-200 text-xs font-mono overflow-x-auto">
                                  {err.body}
                                </pre>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Live Test Output */}
                    {testState && !testState.loading && (
                      <div className="space-y-1.5 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">
                            Kết quả gọi thử trực tiếp:
                          </span>
                          <div className="flex items-center gap-2 flex-wrap">
                            {testState.contentType && (
                              <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-mono text-[11px]">
                                {testState.contentType.split(";")[0]}
                              </span>
                            )}
                            {typeof testState.sizeBytes === "number" && (
                              <span className="text-zinc-400 font-mono">
                                {(testState.sizeBytes / 1024).toFixed(2)} KB
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded font-bold ${
                                testState.status && testState.status < 300
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                  : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                              }`}
                            >
                              HTTP {testState.status}
                            </span>
                            <span className="text-zinc-400">{testState.durationMs} ms</span>
                          </div>
                        </div>
                        <pre className="p-3.5 rounded-xl bg-zinc-950 text-sky-200 text-xs font-mono overflow-x-auto max-h-80">
                          {testState.body}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
