<div align="center">

<img src="img/logo.jpg" alt="BlueBookStudio" width="130" />

# BlueBookStudio · Projeto Studio 51

**Histórias reais com tecnologia do futuro.**
Site oficial do estúdio: portfólio, dossiê de produção e estúdio de criação — tudo estático, sem build.

[![Site no ar](https://img.shields.io/badge/site-no%20ar-2ea44f?style=flat-square&logo=githubpages&logoColor=white)](https://rafaelc666.github.io/studio51/)
[![Páginas](https://img.shields.io/badge/p%C3%A1ginas-3-1f6feb?style=flat-square)](https://rafaelc666.github.io/studio51/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](#)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](#)
[![Sem build](https://img.shields.io/badge/build-nenhum-8957e5?style=flat-square)](#)

[**Site**](https://rafaelc666.github.io/studio51/) ·
[**Dossiê**](https://rafaelc666.github.io/studio51/dossie.html) ·
[**Estúdio**](https://rafaelc666.github.io/studio51/estudio.html) ·
[**Código**](https://github.com/rafaelc666/studio51)

</div>

<img src="img/capa-principal.png" alt="Capa do Studio 51" />

---

## O que é

O **Studio 51** é o canal e o estúdio do BlueBookStudio: histórias contadas com ferramentas de produção que a gente mesmo constrói. Este repositório é o site — três páginas estáticas que rodam em qualquer lugar, sem servidor, sem banco, sem dependência.

| Página | O que tem |
|---|---|
| [`index.html`](index.html) | A porta de entrada: apresentação do estúdio, setores e chamada para o canal |
| [`dossie.html`](dossie.html) | Dossiê de produção: como cada peça é feita, do roteiro ao corte final |
| [`estudio.html`](estudio.html) | Estúdio: as ferramentas internas e o fluxo de criação |

## Rodar local

Não precisa de nada instalado além de um navegador:

```bash
git clone https://github.com/rafaelc666/studio51.git
cd studio51
python3 -m http.server 8080
# abra http://127.0.0.1:8080
```

Abrir o `index.html` direto com dois cliques também funciona — só o `file://` pode bloquear algum `fetch` do JS.

## Estrutura

```
index.html      capa, setores, chamada do canal
dossie.html     dossiê de produção
estudio.html    estúdio e ferramentas
app.js          comportamento da capa
dossie.js       montagem do dossiê
estudio.js      montagem do estúdio
folha-a4.js     exportação em folha A4
trilha.js       trilha sonora das páginas
estilo.css      estilo da capa
dossie.css      estilo do dossiê
estudio.css     estilo do estúdio
img/            logos, setores e patrocinadores
audio/          trilhas
```

## Publicação

O site é publicado pelo **GitHub Pages** direto da branch `main`: qualquer commit entra no ar em um ou dois minutos, em <https://rafaelc666.github.io/studio51/>.

---

<div align="center">

**BlueBookStudio** · feito com intenção

</div>
