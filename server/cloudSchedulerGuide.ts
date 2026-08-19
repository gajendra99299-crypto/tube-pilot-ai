export const CLOUD_DEPLOYMENT_ARCHITECTURE = {
  title: 'Production 24/7 Cloud Architecture (Google Cloud Platform)',
  summary:
    'Ensures YouTube automation runs reliably 24 hours a day, 365 days a year, completely independent of user browser, laptop, or phone connectivity.',
  scaleToZeroExplanation:
    'In serverless container environments (like Google Cloud Run), CPU is typically throttled to zero when there are no incoming HTTP requests. To guarantee scheduled uploads execute precisely on time without keeping a browser open, we provide two battle-tested production strategies:',
  strategies: [
    {
      id: 'cloud_scheduler',
      name: 'Strategy 1: Google Cloud Scheduler HTTP Webhook (Recommended & 100% Free Tier)',
      description:
        'Google Cloud Scheduler triggers the backend `/api/scheduler/cron-trigger` endpoint at your configured cron interval or daily upload time.',
      benefits: [
        'Zero cost (first 3 Cloud Scheduler jobs are 100% free)',
        'Guaranteed execution even if Cloud Run scales to 0 instances',
        'Automatic retry on HTTP 5xx with exponential backoff',
        'Protected via X-Cron-Secret header security',
      ],
      gcloudCommand: `gcloud scheduler jobs create http tubeflow-daily-uploader \\
  --schedule="0 19 * * *" \\
  --time-zone="Asia/Kolkata" \\
  --uri="https://YOUR_CLOUD_RUN_URL/api/scheduler/cron-trigger" \\
  --http-method=POST \\
  --headers="X-Cron-Secret=YOUR_CRON_SECRET,Content-Type=application/json"`,
    },
    {
      id: 'cloud_run_always_on',
      name: 'Strategy 2: Cloud Run with Always-On CPU (--no-cpu-throttling)',
      description:
        'Configures the Cloud Run container with dedicated background CPU allocation so the Node.js timer loop executes continuously 24/7.',
      benefits: [
        'Pure background Node.js daemon execution without external webhook dependencies',
        'Direct in-memory lock resolution and heartbeat monitoring',
        'Immediate queue polling every 20 seconds',
      ],
      gcloudCommand: `gcloud run deploy tubeflow-ai \\
  --image=gcr.io/YOUR_PROJECT/tubeflow-ai \\
  --no-cpu-throttling \\
  --min-instances=1 \\
  --region=asia-southeast1`,
    },
    {
      id: 'cloud_tasks',
      name: 'Strategy 3: Google Cloud Tasks (Enterprise Queue)',
      description:
        'For high-volume channels publishing dozens of videos daily with dedicated rate-limiting and quota enforcement.',
      benefits: [
        'Strict rate limiting (e.g. 1 video every 30 minutes)',
        'Guaranteed at-least-once delivery with deduplication tokens',
      ],
      gcloudCommand: `gcloud tasks queues create youtube-upload-queue --max-concurrent-dispatches=1 --max-dispatches-per-second=0.1`,
    },
  ],
  requiredEnvironmentVariables: [
    { name: 'GOOGLE_CLIENT_ID', description: 'Google Cloud OAuth 2.0 Web Client ID', required: true },
    { name: 'GOOGLE_CLIENT_SECRET', description: 'Google Cloud OAuth 2.0 Client Secret', required: true },
    { name: 'GOOGLE_REFRESH_TOKEN', description: 'Offline OAuth Refresh Token for Drive & YouTube APIs', required: true },
    { name: 'GEMINI_API_KEY', description: 'Google Gemini 2.5 API Key for SEO metadata generation', required: true },
    { name: 'CRON_SECRET', description: 'Shared secret key to authenticate Cloud Scheduler triggers', required: false, default: 'tubeflow_cron_secret_secure_2026' },
  ],
};
