# Local AI Summarization Model 🚀

Your app now uses a **real AI transformer model** that runs entirely on your server - completely free, private, and no API calls needed!

## What is This?

Instead of using external APIs or simple algorithms, we're using:
- **@xenova/transformers** - A library that runs AI models locally in Node.js
- **Xenova/distilbart-cnn-12-6** - A pre-trained transformer model specifically for text summarization
- **Runs 100% locally** - No data leaves your server!

## How It Works

1. **First Time**: When you first generate a summary, the AI model downloads (~500MB)
   - Model files are cached in your project, so it only downloads once
   - Downloads happen automatically from HuggingFace

2. **Subsequent Uses**: The model loads from cache (fast!)
   - Model stays in memory between requests
   - Very fast after the initial load

3. **Privacy**: Your notes never leave your server!
   - Everything processes locally
   - Perfect for sensitive data

## Requirements

- **Node.js 18+** (you're good!)
- **Internet connection** (only for first download)
- **~500MB disk space** (for the model files)
- **RAM**: ~1-2GB (model runs in memory)

## First Use

The first time you generate a summary:
1. The model will download automatically (~500MB)
2. This happens in the background
3. It may take 1-2 minutes depending on your internet
4. After that, it's cached and fast!

You'll see progress in your terminal/logs.

## Model Location

Models are cached in:
```
~/.cache/huggingface/hub/models--Xenova--distilbart-cnn-12-6/
```

You can delete this folder to free up space if needed (it will re-download).

## Performance

- **First summary**: ~2-5 seconds (includes model loading)
- **Subsequent summaries**: ~0.5-2 seconds (model already loaded)
- **Quality**: Much better than simple extractive algorithms!

## Customization

You can customize the summary in `lib/ai-summarize.ts`:

```typescript
// Change model (other options available)
"Xenova/distilbart-cnn-12-6" // Current: Fast, good quality
// "Xenova/pegasus-xsum" // Alternative: Different style
// "Xenova/t5-small" // Smaller model, faster

// Adjust summary length
maxLength: 200  // Maximum characters
minLength: 30   // Minimum characters

// Change device (if you have GPU)
device: "cpu"  // Current: Works everywhere
// device: "webgpu" // Faster if you have GPU support
```

## Troubleshooting

### Model Download Fails
- Check your internet connection
- Make sure you have ~500MB free disk space
- Check if you can access huggingface.co

### Out of Memory
- The model uses ~1-2GB RAM
- Close other applications
- Consider using the simple fallback algorithm

### Slow Performance
- First run is always slower (model loading)
- Subsequent runs are much faster
- You can preload the model on server start

### Want Simpler Solution?
If the AI model is too heavy, the code automatically falls back to the simple extractive algorithm if the AI model fails.

## Comparison

| Feature | AI Model | Simple Algorithm |
|---------|----------|------------------|
| Quality | ⭐⭐⭐⭐⭐ Excellent | ⭐⭐⭐ Good |
| Speed | ⭐⭐⭐ Fast | ⭐⭐⭐⭐⭐ Very Fast |
| Setup | ⭐⭐⭐ One-time download | ⭐⭐⭐⭐⭐ Instant |
| Privacy | ⭐⭐⭐⭐⭐ Perfect | ⭐⭐⭐⭐⭐ Perfect |
| Cost | ⭐⭐⭐⭐⭐ Free | ⭐⭐⭐⭐⭐ Free |

## Summary

You now have a **real AI summarization model** running locally on your server! 🎉

- ✅ No API costs
- ✅ Complete privacy
- ✅ High-quality summaries
- ✅ Works offline (after first download)
- ✅ Fully customizable

Enjoy your local AI-powered note summaries!

