# Roteiro de Inglês A1 → B1 (Vercel + sincronização)

Estrutura:
- `public/index.html`: o roteiro interativo
- `api/progress.js`: API que salva e lê o progresso no Upstash Redis
- `vercel.json`: indica ao Vercel que o site está na pasta `public`

Variáveis de ambiente no Vercel:
- `KV_REST_API_URL` e `KV_REST_API_TOKEN` (ou `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`): criadas automaticamente pela integração Upstash
- `PROGRESS_KEY`: código secreto que você cria e digita no botão ☁️ Sincronização

Depois de alterar variáveis de ambiente, faça um Redeploy.
