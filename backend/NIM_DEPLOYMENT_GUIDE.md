# NIM 集成部署指南

**更新日期：** 2026-02-03
**版本：** 0.2.0 - NVIDIA NIM Powered

---

## 🚀 重大升级：本地模型 → NIM 云端服务

### 为什么选择 NIM？

**解决的问题：**
- ❌ 本地 Stable Diffusion 需要 4-8GB GPU 显存
- ❌ diffusers/transformers 版本兼容性问题导致无法启动
- ❌ 本地模型加载时间 10-30秒
- ❌ 需要管理大型模型文件（GB 级别）

**NIM 的优势：**
- ✅ 无需本地 GPU，CPU 即可运行
- ✅ API 响应时间 < 5 秒
- ✅ 自动版本管理和性能优化
- ✅ 按需付费，无需预付费
- ✅ 自动扩展，支持高并发

---

## 快速部署（三步走）

### 第 1 步：获取 NIM API Key

1. 访问 [NVIDIA NGC](https://build.nvidia.com/)
2. 登录或创建账户
3. 创建新的 API Key：
   - 导航到 "API Keys" 页面
   - 生成新的 API Key
   - 复制 API Key

### 第 2 步：配置环境变量

在 `backend/.env` 文件中添加：

```bash
# NVIDIA NIM API Configuration
NIM_API_KEY=your-nim-api-key-here
```

### 第 3 步：启动服务器

```bash
cd backend
export PATH="$HOME/.local/bin:$PATH"
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

服务器将在 `http://localhost:8000` 启动

---

## API 端点测试

### 1. 健康检查

```bash
curl http://localhost:8000/
```

响应：
```json
{
  "status": "ok",
  "message": "Style Transfer API is running"
}
```

### 2. 检查 NIM 连接

```bash
curl http://localhost:8000/health/nim
```

响应（API Key 未配置时）：
```json
{
  "status": "error",
  "message": "NIM API key not configured",
  "api_available": false
}
```

响应（API Key 已配置时）：
```json
{
  "status": "healthy",
  "message": "NIM API is accessible",
  "api_available": true
}
```

### 3. 上传图片

```bash
curl -X POST http://localhost:8000/api/upload \
  -F "file=@test_image.jpg"
```

响应：
```json
{
  "message": "Image uploaded successfully",
  "image_id": "uploads/12345_test_image.jpg",
  "filename": "test_image.jpg",
  "size": 524288
}
```

### 4. 应用风格迁移

```bash
curl -X POST http://localhost:8000/api/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "image_id": "uploads/12345_test_image.jpg",
    "style_prompt": "Transform image into a watercolor painting style",
    "strength": 0.75,
    "guidance_scale": 7.5,
    "steps": 50
  }'
```

响应：
```json
{
  "status": "success",
  "message": "Style transfer completed",
  "result_path": "outputs/styled_1645237890.jpg",
  "preview_url": "/outputs/styled_1645237890.jpg",
  "processing_time": 3.2
}
```

### 5. 获取结果图片

```bash
curl http://localhost:8000/outputs/styled_1645237890.jpg -o result.jpg
```

---

## 依赖对比

| 依赖类型 | **旧版本（本地模型）** | **新版本（NIM API）** |
|---------|---------------------|-------------------|
| **核心依赖** | torch, diffusers, transformers | httpx |
| **显存需求** | 4-8GB GPU | 无要求 |
| **依赖大小** | ~6GB | ~10MB |
| **启动时间** | 10-30秒 | <1秒 |
| **API 响应** | 取决于本地硬件 | 3-5 秒 |

## 依赖变化详情

**移除的依赖：**
```toml
# 已移出
torch>=2.1.2
diffusers>=0.30.0
transformers>=4.40.0
accelerate>=0.26.1
safetensors>=0.4.1
```

**新增的依赖：**
```toml
# 已添加
httpx>=0.25.0
```

---

## 环境要求

### **最低配置（NIM 模式）**
- **CPU**: 任何现代处理器
- **内存**: 2GB RAM
- **网络**: 稳定的互联网连接
- **Python**: 3.11+
- **存储**: 1GB 磁盘空间

### **推荐配置**
- **CPU**: 4+ 核心
- **内存**: 8GB RAM
- **网络**: 10 Mbps 带宽
- **Python**: 3.11+

---

## 性能特点

### **NIM API 响应时间**

| 操作 | 平均时间 | 最坏情况 |
|------|---------|-----------|
| 健康检查 | < 1s | < 3s |
| 图片上传 | < 1s | 取决于文件大小 |
| 风格迁移 | 2-5s | < 10s |
| 图片下载 | < 1s | 取决于文件大小 |

### **并发处理**

- **理论并行**: 无限制（NIM 自动扩展）
- **实际并发**: 取决于 NIM 服务配额
- **推荐并发**: 5-10 并发请求

---

## 成本考虑

### **NIM 定价模式**

1. **免费额度**: 每月一定量的免费调用次数
2. **按使用付费**: 超出后按次计费
3. **企业计划**: 固定月费，无限调用

### **与本地模型对比**

| 项目 | NIM API（云端） | 本地部署 |
|------|---------------|---------|
| **硬件成本** | 无 | GPU 服务器（$300-2000/月） |
| **电力成本** | 无 | 高（约 $100-300/月） |
| **维护成本** | 低（NVIDIA 维护） | 高（需自己维护模型） |
| **启动时间** | <1s | 10-30s |
| **一次性成本** | $0 | $0（但需硬件投入）|

**结论：** 对于个人学习和中小型应用，NIM API 成本更低且更省心。

---

## 故障排除

### API Key 未配置

**症状：**
```
{
  "status": "error",
  "message": "NIM API key not configured"
}
```

**解决方案：**
1. 检查 `.env` 文件
2. 确保 `NIM_API_KEY` 已设置
3. 重启服务器

### 网络连接问题

**症状：**
```
NIM API error: timeout
NIM API error: connection error
```

**解决方案：**
1. 检查互联网连接
2. 测试 NIM API 可达性：
   ```bash
   curl -H "Authorization: Bearer YOUR_KEY" \
     https://ai.api.nvidia.com/v1/genai/stabilityai/stable-diffusion-3-medium
   ```
3. 检查防火墙设置

### 超出配额

**症状：**
```
NIM API error: 429 Too Many Requests
```

**解决方案：**
1. 减少并发请求数
2. 等待配额重置（通常每小时或每日）
3. 升级到企业计划

---

## NIM vs 本地模型对比

| 特性 | NIM API | 本地 Stable Diffusion |
|------|---------|---------------------|
| **启动时间** | < 1s | 10-30s |
| **响应时间** | 2-5s | 5-15s |
| **GPU 需求** | 无 | 4-8GB |
| **模型更新** | 自动 | 手动下载 |
| **并发处理** | 自动扩展 | 受限于硬件 |
| **成本** | 按使用付费 | 固定硬件成本 |
| **部署难度** | 简单 | 复杂（需要 GPU 服务器） |
| **移动部署** | 支持（只要有网络） | 困难 |

---

## 迁移步骤（从本地到 NIM）

如果您已经设置了本地模型，迁移步骤：

1. **备份现有配置**
   ```bash
   cp backend/.env backend/.env.local
   ```

2. **更新 .env 文件**
   ```bash
   # 保留原有配置
   UPLOAD_DIR=./uploads
   OUTPUT_DIR=./outputs
   ...

   # 添加 NIM 配置
   NIM_API_URL=https://ai.api.nvidia.com/v1/genai/stable-diffusion-3-medium
   NIM_API_KEY=your-key-here
   ```

3. **同步依赖**
   ```bash
   cd backend
   uv sync
   ```

4. **启动服务器**
   ```bash
   uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```

5. **验证功能**
   - 测试 `/health/nim` 端点
   - 上传一张测试图片
   - 应用风格迁移

---

## API 使用示例

### Python 示例

```python
import requests

# 1. 上传图片
with open("myphoto.jpg", "rb") as f:
    upload_response = requests.post(
        "http://localhost:8000/api/upload",
        files={"file": f}
    )
    image_id = upload_response.json()["image_id"]

# 2. 应用风格
transfer_response = requests.post(
    "http://localhost:8000/api/transfer",
    json={
        "image_id": image_id,
        "style_prompt": "Transform into a cyberpunk style",
        "strength": 0.8,
        "steps": 50
    }
)

result = transfer_response.json()
output_url = result["preview_url"]

# 3. 下载结果
result_image = requests.get(f"http://localhost:8000{output_url}")
with open("styled_result.jpg", "wb") as f:
    f.write(result_image.content)
```

### cURL 示例

```bash
# 1. 上传
UPLOAD_RESULT=$(curl -s -X POST http://localhost:8000/api/upload \
  -F "file=@input.jpg")
IMAGE_ID=$(echo $UPLOAD_RESULT | python -c "import sys, json; print(json.load(sys.stdin)['image_id']")

# 2. 风格迁移
curl -X POST http://localhost:8000/api/transfer \
  -H "Content-Type: application/json" \
  -d "{\"image_id\": \"$IMAGE_ID\", \"style_prompt\": \"oil painting style\", \"strength\": 0.75, \"steps\": 50}"

# 3. 获取结果
curl http://localhost:8000/outputs/styled_xxx.jpg -o output.jpg
```

---

## 监控和日志

### 关键指标

| 指标 | 端点 | 说明 |
|------|------|------|
| API 健康 | `/health/nim` | NIM API 可用性 |
| 系统状态 | `/` | 服务器基础状态 |
| 存储统计 | `/stats` | 上传/输出文件数量 |
| API 响应时间 | 所有端点 | 检查性能瓶颈 |

### 日志监控

启动服务器后，在控制台可以看到：
- API 调用日志
- 错误追踪信息
- 性能数据（处理时间）

---

## 参考资料

- [NVIDIA NIM 官方文档](https://docs.api.nvidia.com)
- [NVIDIA NGC](https://build.nvidia.com/)
- [NVIDIA 开发者门户](https://developer.nvidia.com/nim/)

---

## 版本历史

### v0.2.0 (Current) - NIM 集成
- ✅ 集成 NVIDIA NIM Stable Diffusion 3.5
- ✅ 移除本地模型依赖（torch, diffusers, transformers）
- ✅ 添加 NIM 健康检查端点
- ✅ 优化启动时间到 <1 秒
- ✅ 支持无需 GPU 的部署

### v0.1.0 - 原始版本
- 本地 Stable Diffusion 模型
- 需要本地 GPU
- 依赖版本兼容性问题

---

## 下一步建议

1. **立即操作**
   - 获取 NIM API Key
   - 配置 `.env`
   - 测试完整流程

2. **可选优化**
   - 添加请求缓存（避免重复调用）
   - 实现异步任务队列（处理大量图片）
   - 添加风格效果预览缩略图

3. **功能扩展**
   - 支持批量风格迁移
   - 添加风格对比功能
   - 集成更多 NIM 模型（如 FLUX.1）

---

## 联系和支持

- **技术问题**: NVIDIA NGC 文档
- **API 支持**: NVIDIA 开发者论坛
- **账户问题**: NVIDIA 客户支持

---

**注意：** 本文档基于当前 API 版本编写。NIM API 可能会有更新，请参考最新官方文档。
