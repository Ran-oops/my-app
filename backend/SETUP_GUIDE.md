# Environment Configuration Guide

## Quick Setup

1. Copy the example environment file:
```bash
cd backend
cp .env.example .env
```

2. Edit `.env` and add your NVIDIA NIM API key.

## NVIDIA NIM API Key Setup

### Step 1: Get Your API Key

1. Visit [NVIDIA Build Portal](https://build.nvidia.com/)
2. Sign up or log in with your NVIDIA account
3. Navigate to **API Keys** section in the sidebar
4. Click **Generate New Key**
5. Copy the generated API key
6. **Important**: Save your key securely, as you won't be able to see it again

### Step 2: Configure Environment Variables

Edit `backend/.env` and replace the placeholder:

```env
# NVIDIA NIM API
NIM_API_KEY=your-actual-api-key-here
```

Optional customizations:

```env
# NIM API URL (default is for Stable Diffusion 3 Medium)
NIM_API_URL=https://ai.api.nvidia.com/v1/genai/stabilityai/stable-diffusion-3-medium

# Model parameters (optional - these have sensible defaults)
DEFAULT_STRENGTH=0.75           # Style application strength (0.1-1.0)
DEFAULT_GUIDANCE_SCALE=7.5      # How strictly to follow the style prompt (1-20)
DEFAULT_STEPS=50                # Number of denoising steps (10-100)
TIMEOUT=60                      # Request timeout in seconds
```

## Available NIM Models

### Stable Diffusion Models

1. **Stable Diffusion 3 Medium** (Default)
   - URL: `https://ai.api.nvidia.com/v1/genai/stabilityai/stable-diffusion-3-medium`
   - Best for: General purpose style transfer
   - Fast inference, good quality

2. **Stable Diffusion XL**
   - URL: `https://ai.api.nvidia.com/v1/genai/stabilityai/stable-diffusion-xl`
   - Best for: High-resolution outputs
   - Higher quality, slightly slower

### Usage

To switch models, update `NIM_API_URL` in your `.env`:

```env
NIM_API_URL=https://ai.api.nvidia.com/v1/genai/stabilityai/stable-diffusion-xl
```

## API Pricing & Limits

- **Free Tier**: 100 requests/day (subject to change)
- **Paid Tier**: Higher quotas available
- **Rate Limits**: Check your NVIDIA Build dashboard
- **Cost**: Pay-per-use based on model and resolution

For detailed pricing, visit: https://build.nvidia.com/pricing

## Testing Your Configuration

After setting your API key, verify it works:

```bash
# Start the backend
cd backend
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000

# Check NIM health
curl http://localhost:8000/health/nim
```

Expected response:
```json
{
  "status": "ok",
  "message": "NIM API is accessible",
  "api_url": "https://ai.api.nvidia.com/v1/genai/stabilityai/stable-diffusion-3-medium"
}
```

If you see `"NIM API key not configured"`, check your `.env` file.

## Troubleshooting

### Issue: "NIM API key not configured"

**Solution**: Make sure:
- `.env` file exists in `backend/` directory
- `NIM_API_KEY` is set with a valid key
- No quotes around the API key
- No trailing spaces

### Issue: "Invalid API key"

**Solution**:
- Verify the API key is correct
- Check if the key was regenerated
- Ensure you're using the latest key from NVIDIA Build portal

### Issue: "Rate limit exceeded"

**Solution**:
- Check your quota at https://build.nvidia.com/
- Wait for the rate limit to reset (usually daily)
- Consider upgrading to a paid plan for higher limits

### Issue: "Request timeout"

**Solution**:
- Increase `TIMEOUT` in `.env` (default is 60 seconds)
- Try a smaller image size
- Use a faster model (like SD3 Medium)

### Issue: "API is not accessible"

**Solution**:
- Check your internet connection
- Verify NVIDIA Build service is up: https://status.nvidia.com/
- Try accessing the API URL directly in a browser

## Security Best Practices

1. **Never commit `.env`** to version control (it's in `.gitignore`)
2. **Rotate API keys** regularly for security
3. **Use separate keys** for development and production
4. **Monitor usage** in NVIDIA Build dashboard
5. **Implement rate limiting** in production apps

## Environment Variables Reference

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `UPLOAD_DIR` | Directory for uploaded images | `./uploads` | No |
| `OUTPUT_DIR` | Directory for processed images | `./outputs` | No |
| `MAX_UPLOAD_SIZE` | Max upload size in bytes | `10485760` | No |
| `ALLOWED_EXTENSIONS` | Allowed image formats | `jpg,jpeg,png,webp` | No |
| `NIM_API_KEY` | Your NVIDIA NIM API key | - | **Yes** |
| `NIM_API_URL` | NIM API endpoint | SD3 Medium URL | No |
| `DEFAULT_STRENGTH` | Default style strength | `0.75` | No |
| `DEFAULT_GUIDANCE_SCALE` | Default guidance scale | `7.5` | No |
| `DEFAULT_STEPS` | Default denoising steps | `50` | No |
| `TIMEOUT` | Request timeout (seconds) | `60` | No |

## Next Steps

Once configured:

1. Start the backend:
   ```bash
   cd backend
   uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```

2. Start the frontend:
   ```bash
   cd frontend
   pnpm run dev
   ```

3. Open http://localhost:5173

4. Upload an image, select a style, and start creating!

## Support

- NVIDIA Build Documentation: https://build.nvidia.com/docs
- NIM API Reference: Check the NVIDIA Build portal
- Project Issues: Use the project's issue tracker
