# doiis — site institucional

Site estático (HTML/CSS/JS) para a **doiis**, dupla de fotógrafos de casamento. Design minimalista, responsivo (mobile-first) e pronto para hospedar em qualquer serviço de arquivos estáticos (Netlify, Vercel, GitHub Pages, Cloudflare Pages, S3, etc.).

## Estrutura

```
.
├── index.html          # Home
├── portfolio.html      # Galeria com filtros e lightbox
├── sobre.html          # Sobre nós
├── pacotes.html        # Bronze / Prata / Ouro
├── orcamento.html      # Formulário de contato
├── css/styles.css      # Design system
└── js/main.js          # Nav mobile, filtros, lightbox, validação
```

## Como rodar localmente

Sem build. Basta servir os arquivos:

```bash
# opção 1 — python
python3 -m http.server 8080

# opção 2 — node
npx serve .
```

Abra http://localhost:8080.

## Deploy

- **Netlify / Vercel / Cloudflare Pages**: conecte o repositório e publique a raiz.
- **GitHub Pages**: ative em *Settings → Pages → Deploy from branch*.

## Formulário de orçamento

O `orcamento.html` envia via JavaScript após validação. Por padrão exibe apenas a tela de sucesso simulada. Para integrar com um backend real, edite `js/main.js` e substitua o bloco `setTimeout` por um `fetch()` para o endpoint desejado.

Exemplo com [Formspree](https://formspree.io):

```js
fetch('https://formspree.io/f/SEU_ID', {
  method: 'POST',
  body: new FormData(form),
  headers: { Accept: 'application/json' }
})
.then(r => r.ok ? showSuccess() : showError());
```

O formulário também aceita pré-seleção de pacote via query string, p.ex. `orcamento.html?pacote=prata` — o botão "Solicitar este pacote" em `pacotes.html` já usa isso.

## Imagens

As imagens de exemplo vêm do Unsplash (CDN com redimensionamento automático via parâmetros `w=` e `q=`). Para produção, substitua pelos arquivos reais da doiis otimizados (WebP/AVIF, responsive `srcset`) e mantenha `loading="lazy"` em tudo que não está acima da dobra.

## Paleta & tipografia

- **Cores**: branco `#ffffff`, cinza `#f6f4f0`, preto `#1a1a1a`, acento areia `#b08968`.
- **Fontes**: Cormorant Garamond (display) + Inter (texto), via Google Fonts.

## Acessibilidade

- Skip link, `aria-*` na navegação e lightbox, foco visível, respeita `prefers-reduced-motion`.
- Navegação por teclado no lightbox (Esc / ←→).
