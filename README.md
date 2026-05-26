# Gerador de Senhas Seguras

Ferramenta web para geração de senhas aleatórias e seguras, diretamente no navegador — sem servidor, sem coleta de dados.

---

## Funcionalidades

- **Geração instantânea** de senhas aleatórias ao carregar a página
- **Comprimento configurável** entre 12 e 64 caracteres via slider
- **Conjuntos de caracteres** selecionáveis de forma independente:
  - Letras maiúsculas (`A–Z`)
  - Letras minúsculas (`a–z`)
  - Números (`0–9`)
  - Símbolos (`!@#$%&*()-_=+[]{};:,.?/`)
- **Indicador de força** da senha em tempo real (Média / Forte / Muito forte)
- **Cópia com um clique** via `navigator.clipboard` com fallback para `execCommand`
- **Modal de confirmação** exibido ao copiar, com opção de copiar novamente
- **Seção de FAQ** com accordion exclusivo (apenas um item aberto por vez)
- **Totalmente responsivo** — funciona em desktop, tablet e mobile
- **Acessibilidade** — uso de `aria-label`, `role="dialog"` e `aria-modal`
- **Sem dependências externas** — apenas HTML, CSS e JavaScript puro

---

## Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML5 | Estrutura semântica da página |
| CSS3 | Estilização, responsividade e animações |
| JavaScript (ES6+) | Lógica de geração, cópia e interatividade |
| Web Crypto API | Geração de números aleatórios criptograficamente seguros |
| Google Fonts (Inter) | Tipografia |

---

## Estrutura do projeto

```
password-generator/
├── index.html   # Estrutura HTML da aplicação
├── style.css    # Estilos e responsividade
├── script.js    # Lógica de geração e interatividade
└── README.md    # Documentação
```

---

## Como usar

Por não depender de nenhum servidor ou build tool, basta abrir o arquivo diretamente no navegador:

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/password-generator.git

# Acesse a pasta
cd password-generator

# Abra no navegador
open index.html
# ou arraste o arquivo index.html para o navegador
```

Também é possível servir localmente com qualquer servidor estático, por exemplo:

```bash
# Com Python
python3 -m http.server 3000

# Com Node.js (npx)
npx serve .
```

---

## Segurança

A geração de senhas utiliza a [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues) (`crypto.getRandomValues`), que fornece números aleatórios criptograficamente seguros — diferente do `Math.random()`, que não é adequado para fins de segurança.

Nenhuma senha gerada é enviada para qualquer servidor. Todo o processamento acontece localmente no navegador do usuário.

---

## Cálculo da força da senha

A força é calculada com base em dois fatores: comprimento e variedade de conjuntos de caracteres selecionados.

| Critério | Pontos |
|---|---|
| Comprimento ≥ 12 | +35 |
| Comprimento ≥ 16 | +25 |
| Comprimento ≥ 24 | +20 |
| Cada conjunto de caracteres ativo | +10 |

| Pontuação final | Classificação |
|---|---|
| < 50 | Média |
| 50 – 74 | Forte |
| ≥ 75 | Muito forte |

---

## Compatibilidade

Compatível com todos os navegadores modernos que suportam a Web Crypto API:

| Navegador | Versão mínima |
|---|---|
| Chrome | 37+ |
| Firefox | 34+ |
| Safari | 11+ |
| Edge | 12+ |

---

## Licença

Distribuído sob a [MIT License](https://opensource.org/licenses/MIT).

```
MIT License

Copyright (c) 2025

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
