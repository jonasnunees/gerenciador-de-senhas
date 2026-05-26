// =============================================================================
// GERADOR DE SENHAS SEGURAS — script.js
// =============================================================================
// Organização das seções:
// 1. Referências aos elementos do HTML (seletores do DOM)
// 2. Conjuntos de caracteres disponíveis
// 3. Funções utilitárias de aleatoriedade
// 4. Lógica de geração da senha
// 5. Lógica do indicador de força
// 6. Lógica de cópia para a área de transferência
// 7. Eventos de interação do usuário (event listeners)
// 8. Inicialização
// =============================================================================


// =============================================================================
// 1. REFERÊNCIAS AOS ELEMENTOS DO HTML (SELETORES DO DOM)
// =============================================================================
// Antes de qualquer coisa, precisamos "pegar" os elementos da página HTML
// para que o JavaScript possa lê-los e modificá-los.
//
// document.getElementById("id") busca no HTML o elemento que tem aquele id.
// Guardamos cada referência em uma constante (const) para reutilizar
// ao longo do código sem precisar buscar o elemento toda vez.
//
// "const" declara uma variável cujo valor não pode ser reatribuído,
// o que é ideal para referências a elementos que nunca mudam.
// =============================================================================

// Elemento <span> onde a senha gerada é exibida na tela.
const passwordOutput = document.getElementById("passwordOutput");

// Botão "↻" que gera uma nova senha ao ser clicado.
const generateBtn = document.getElementById("generateBtn");

// Botão "Copiar senha" do card principal.
const copyBtn = document.getElementById("copyBtn");

// Slider (range) que controla o comprimento da senha.
const lengthRange = document.getElementById("lengthRange");

// Elemento que exibe o número atual do slider (ex: "12", "32").
const lengthValue = document.getElementById("lengthValue");

// Checkboxes de seleção dos tipos de caractere.
const uppercase = document.getElementById("uppercase"); // Letras maiúsculas
const lowercase = document.getElementById("lowercase"); // Letras minúsculas
const numbers   = document.getElementById("numbers");   // Números
const symbols   = document.getElementById("symbols");   // Símbolos

// Elementos da barra de força da senha.
const strengthFill = document.getElementById("strengthFill"); // Preenchimento da barra
const strengthText = document.getElementById("strengthText"); // Texto ("Forte", etc.)

// Elementos do modal (janela que aparece ao copiar a senha).
const modalOverlay  = document.getElementById("modalOverlay");  // Fundo escuro
const modalPassword = document.getElementById("modalPassword"); // Texto da senha no modal
const closeModal    = document.getElementById("closeModal");    // Botão "Entendi"
const modalCopyBtn  = document.getElementById("modalCopyBtn");  // Botão de copiar novamente
const modalCopyText = document.getElementById("modalCopyText"); // Texto do botão de copiar


// =============================================================================
// 2. CONJUNTOS DE CARACTERES DISPONÍVEIS
// =============================================================================
// Um objeto que agrupa as strings de caracteres de cada categoria.
// Cada propriedade do objeto corresponde a uma opção do checkbox no HTML.
//
// Um objeto em JavaScript é uma coleção de pares chave: valor,
// declarado com chaves {}. Aqui, cada chave é o nome da categoria
// e cada valor é uma string com todos os caracteres daquele grupo.
// =============================================================================

const charSets = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",   // 26 letras maiúsculas
  lowercase: "abcdefghijklmnopqrstuvwxyz",   // 26 letras minúsculas
  numbers:   "0123456789",                   // 10 dígitos
  symbols:   "!@#$%&*()-_=+[]{};:,.?/"      // 20 símbolos especiais
};


// =============================================================================
// 3. FUNÇÕES UTILITÁRIAS DE ALEATORIEDADE
// =============================================================================
// Funções auxiliares responsáveis pela parte criptográfica do gerador.
// Usamos a Web Crypto API (crypto.getRandomValues) em vez de Math.random()
// porque Math.random() não é seguro para senhas — ele usa um gerador
// pseudoaleatório previsível, enquanto a Web Crypto API usa entropia
// do sistema operacional, tornando os valores imprevisíveis.
// =============================================================================

/**
 * Retorna um caractere aleatório de uma string fornecida.
 *
 * @param {string} chars - String com os caracteres possíveis (ex: "ABC...Z")
 * @returns {string} Um único caractere escolhido aleatoriamente
 */
function getRandomChar(chars) {
  // crypto.getRandomValues preenche um array tipado com valores aleatórios
  // seguros. Uint32Array(1) cria um array com 1 número inteiro sem sinal
  // de 32 bits, que pode variar de 0 a 4.294.967.295.
  //
  // [0] acessa o primeiro (e único) elemento desse array.
  //
  // O operador % (módulo) retorna o resto da divisão.
  // Ex: se o número aleatório for 17 e chars.length for 5,
  //     17 % 5 = 2 → pega o caractere no índice 2.
  // Isso garante que o índice sempre fique entre 0 e chars.length - 1.
  const randomIndex = crypto.getRandomValues(new Uint32Array(1))[0] % chars.length;

  // Retorna o caractere na posição sorteada.
  // Em JavaScript, strings são acessadas como arrays: "ABC"[1] === "B"
  return chars[randomIndex];
}

/**
 * Embaralha os caracteres de uma string de forma aleatória e segura.
 * Usa o algoritmo Fisher-Yates, que garante que todas as permutações
 * possíveis sejam igualmente prováveis.
 *
 * Isso é necessário porque a senha é montada com pelo menos 1 caractere
 * de cada grupo selecionado. Sem embaralhar, a senha sempre começaria
 * com maiúscula, depois minúscula, depois número, etc. — o que é previsível.
 *
 * @param {string} text - A string a ser embaralhada
 * @returns {string} A mesma string com os caracteres em ordem aleatória
 */
function shuffleString(text) {
  // Converte a string em um array de caracteres individuais.
  // "abc".split("") → ["a", "b", "c"]
  // Isso é necessário porque strings em JavaScript são imutáveis —
  // não podemos trocar posições diretamente nelas.
  const array = text.split("");

  // Algoritmo Fisher-Yates: percorre o array de trás para frente.
  // A cada iteração, sorteia um índice aleatório entre 0 e i (inclusive)
  // e troca o elemento atual com o elemento sorteado.
  for (let i = array.length - 1; i > 0; i--) {
    // Sorteia um índice aleatório entre 0 e i (inclusive).
    const randomIndex = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);

    // Desestruturação para trocar dois elementos sem variável temporária.
    // [a, b] = [b, a] é equivalente a:
    //   const temp = a; a = b; b = temp;
    [array[i], array[randomIndex]] = [array[randomIndex], array[i]];
  }

  // Reconverte o array de volta para string.
  // ["a", "c", "b"].join("") → "acb"
  return array.join("");
}


// =============================================================================
// 4. LÓGICA DE GERAÇÃO DA SENHA
// =============================================================================
// Funções responsáveis por ler as opções escolhidas pelo usuário,
// montar a senha respeitando as regras de composição e exibi-la na tela.
// =============================================================================

/**
 * Lê os checkboxes marcados e retorna apenas os grupos ativos,
 * cada um com sua string de caracteres correspondente.
 *
 * @returns {Array<{checked: boolean, chars: string}>} Array de grupos ativos
 */
function getSelectedOptions() {
  // Cria um array com os 4 grupos possíveis, cada um como um objeto
  // com a propriedade "checked" (valor atual do checkbox) e "chars"
  // (a string de caracteres do grupo).
  return [
    { checked: uppercase.checked, chars: charSets.uppercase },
    { checked: lowercase.checked, chars: charSets.lowercase },
    { checked: numbers.checked,   chars: charSets.numbers   },
    { checked: symbols.checked,   chars: charSets.symbols   }
  ]
  // .filter() cria um novo array contendo apenas os itens que passam
  // no teste da função passada como argumento.
  // Aqui, mantemos apenas os objetos onde "checked" é true.
  .filter(option => option.checked);
}

/**
 * Gera uma nova senha com base nas configurações atuais do usuário
 * e atualiza a interface com a senha gerada e o indicador de força.
 */
function generatePassword() {
  // Lê o valor atual do slider e garante o mínimo de 12 caracteres.
  // Number() converte a string do slider em número.
  // Math.max(a, b) retorna o maior entre dois valores.
  const length = Math.max(12, Number(lengthRange.value));

  // Obtém os grupos de caracteres que estão marcados.
  const selectedOptions = getSelectedOptions();

  // Proteção: se o usuário desmarcar todos os checkboxes,
  // força a marcação de "letras minúsculas" para não gerar uma senha vazia.
  if (selectedOptions.length === 0) {
    lowercase.checked = true;
    selectedOptions.push({ checked: true, chars: charSets.lowercase });
  }

  // Variável que acumulará os caracteres da senha.
  let password = "";

  // Variável que acumulará todos os caracteres possíveis dos grupos ativos.
  // Será usada para completar a senha até o comprimento desejado.
  let allChars = "";

  // Garante que a senha contenha pelo menos 1 caractere de cada grupo ativo.
  // Isso assegura a diversidade de tipos na senha (ex: pelo menos 1 número,
  // pelo menos 1 símbolo, etc.) antes de preenchê-la aleatoriamente.
  selectedOptions.forEach(option => {
    password  += getRandomChar(option.chars); // 1 caractere garantido do grupo
    allChars  += option.chars;                // acumula todos os caracteres possíveis
  });

  // Preenche o restante da senha com caracteres aleatórios de todos os grupos.
  // O loop continua até a senha atingir o comprimento definido pelo slider.
  while (password.length < length) {
    password += getRandomChar(allChars);
  }

  // Embaralha a senha antes de exibir, para que os caracteres garantidos
  // (do forEach acima) não apareçam sempre no início.
  // .textContent atualiza o texto visível no elemento HTML sem interpretar HTML.
  passwordOutput.textContent = shuffleString(password);

  // Atualiza a barra e o texto de força com base no comprimento e
  // na quantidade de grupos ativos.
  updateStrength(length, selectedOptions.length);
}


// =============================================================================
// 5. LÓGICA DO INDICADOR DE FORÇA
// =============================================================================
// Calcula uma pontuação para a senha com base em critérios objetivos
// e atualiza a barra de progresso e o rótulo de texto na interface.
// =============================================================================

/**
 * Calcula a força da senha e atualiza a barra visual e o texto descritivo.
 *
 * Critérios de pontuação:
 * - Comprimento >= 12 caracteres: +35 pontos
 * - Comprimento >= 16 caracteres: +25 pontos adicionais
 * - Comprimento >= 24 caracteres: +20 pontos adicionais
 * - Cada grupo de caracteres ativo: +10 pontos
 * Pontuação máxima: 100 pontos
 *
 * @param {number} length         - Comprimento atual da senha
 * @param {number} selectedGroups - Quantidade de grupos de caracteres ativos
 */
function updateStrength(length, selectedGroups) {
  // Começa com pontuação zero e acumula pontos conforme os critérios.
  let score = 0;

  // As condições são cumulativas: uma senha de 24 caracteres soma
  // os pontos de todas as três faixas (35 + 25 + 20 = 80 só pelo comprimento).
  if (length >= 12) score += 35;
  if (length >= 16) score += 25;
  if (length >= 24) score += 20;

  // Cada grupo de caractere ativo contribui com 10 pontos.
  // Ex: 3 grupos ativos = +30 pontos.
  score += selectedGroups * 10;

  // Garante que a pontuação não ultrapasse 100 (limite da barra).
  // Math.min(a, b) retorna o menor entre dois valores.
  const finalScore = Math.min(score, 100);

  // Atualiza a largura da barra de força via CSS inline.
  // Template literals (crase + ${}) permitem inserir variáveis dentro de strings.
  // Ex: finalScore = 75 → '75%'
  strengthFill.style.width = `${finalScore}%`;

  // Define o texto e as cores conforme a faixa de pontuação.
  if (finalScore < 50) {
    // Faixa baixa: cor amarelo/dourado para indicar atenção.
    strengthText.textContent          = "Média";
    strengthText.style.color          = "#9a6b00";
    strengthFill.style.background     = "#c58a00";
  } else if (finalScore < 75) {
    // Faixa intermediária: verde para indicar que está bom.
    strengthText.textContent          = "Forte";
    strengthText.style.color          = "#176b38";
    strengthFill.style.background     = "#176b38";
  } else {
    // Faixa alta: verde para indicar excelente segurança.
    strengthText.textContent          = "Muito forte";
    strengthText.style.color          = "#176b38";
    strengthFill.style.background     = "#176b38";
  }
}


// =============================================================================
// 6. LÓGICA DE CÓPIA PARA A ÁREA DE TRANSFERÊNCIA
// =============================================================================
// Funções que copiam a senha e exibem o modal de confirmação.
// Usam a API moderna de clipboard com fallback para navegadores antigos.
// =============================================================================

/**
 * Copia um texto para a área de transferência do sistema operacional.
 * Tenta primeiro a API moderna (navigator.clipboard), que é assíncrona
 * e requer permissão do usuário. Se falhar, usa o método legado com
 * um campo de texto temporário oculto.
 *
 * A palavra "async" transforma a função em assíncrona, permitindo
 * usar "await" dentro dela para esperar operações demoradas sem
 * travar o restante do código.
 *
 * @param {string} text - O texto a ser copiado
 */
async function copyToClipboard(text) {
  try {
    // Tenta usar a API moderna de clipboard.
    // "await" pausa a execução desta função até que a Promise seja resolvida,
    // mas sem bloquear o resto da página.
    await navigator.clipboard.writeText(text);
  } catch (error) {
    // Se a API moderna falhar (navegador antigo ou sem permissão),
    // usa o método legado:

    // 1. Cria um campo de texto invisível temporário.
    const temporaryInput = document.createElement("input");

    // 2. Define seu valor como o texto a ser copiado.
    temporaryInput.value = text;

    // 3. Adiciona o campo ao body (ele precisa estar no DOM para ser selecionado).
    document.body.appendChild(temporaryInput);

    // 4. Seleciona todo o texto do campo.
    temporaryInput.select();

    // 5. Executa o comando de cópia (método antigo, ainda amplamente suportado).
    document.execCommand("copy");

    // 6. Remove o campo temporário do DOM para não deixar rastros na página.
    temporaryInput.remove();
  }
}

/**
 * Copia a senha exibida na tela e abre o modal de confirmação.
 * É chamada quando o usuário clica em "Copiar senha".
 */
async function copyPassword() {
  // Lê o texto atual do elemento que exibe a senha.
  const password = passwordOutput.textContent;

  // Copia a senha para a área de transferência.
  await copyToClipboard(password);

  // Exibe a senha dentro do modal para o usuário confirmar o que foi copiado.
  modalPassword.textContent = password;

  // Torna o modal visível adicionando a classe CSS "active".
  // classList.add() adiciona uma classe a um elemento sem remover as existentes.
  modalOverlay.classList.add("active");
}


// =============================================================================
// 7. EVENTOS DE INTERAÇÃO DO USUÁRIO (EVENT LISTENERS)
// =============================================================================
// Event listeners "escutam" ações do usuário (cliques, teclas, mudanças)
// e executam uma função em resposta.
//
// addEventListener(evento, função) registra um ouvinte para um evento
// específico em um elemento. Quando o evento ocorre, a função é chamada.
// =============================================================================

// --- Slider de comprimento ---
// O evento "input" dispara continuamente enquanto o slider é arrastado,
// proporcionando atualização em tempo real.
lengthRange.addEventListener("input", () => {
  // Atualiza o número exibido ao lado do slider com o valor atual.
  lengthValue.textContent = lengthRange.value;

  // Regenera a senha com o novo comprimento.
  generatePassword();
});

// --- Checkboxes de tipos de caractere ---
// Itera sobre um array com os 4 checkboxes e registra o mesmo listener
// em todos de uma vez, evitando repetição de código.
// O evento "change" dispara quando o estado do checkbox muda (marcado/desmarcado).
[uppercase, lowercase, numbers, symbols].forEach(input => {
  input.addEventListener("change", generatePassword);
});

// --- Botão de gerar nova senha ---
// O evento "click" dispara quando o usuário clica no botão.
generateBtn.addEventListener("click", generatePassword);

// --- Botão de copiar senha ---
copyBtn.addEventListener("click", copyPassword);

// --- Botão de copiar novamente dentro do modal ---
// Usa uma função assíncrona anônima (arrow function com async).
modalCopyBtn.addEventListener("click", async () => {
  // Copia o texto da senha exibida no modal.
  await copyToClipboard(modalPassword.textContent);

  // Adiciona a classe "copied" para aplicar o estilo verde de confirmação.
  modalCopyBtn.classList.add("copied");

  // Substitui o conteúdo interno do botão por um ícone de "check" verde
  // e o texto "Copiado". innerHTML permite inserir HTML diretamente.
  modalCopyBtn.innerHTML = `
    <svg viewBox="0 0 24 24" fill="#176b38" stroke="#176b38" stroke-width="2">
      <circle cx="12" cy="12" r="10"></circle>
      <path d="M8 12l2.5 2.5L16 9" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path>
    </svg>
    <span>Copiado</span>
  `;

  // Após 2000ms (2 segundos), reverte o botão para o estado original.
  // setTimeout(função, tempo) executa a função depois do tempo especificado (em ms).
  setTimeout(() => {
    // Remove a classe de confirmação.
    modalCopyBtn.classList.remove("copied");

    // Restaura o ícone e texto originais do botão.
    modalCopyBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="9" y="9" width="13" height="13"></rect>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
      </svg>
      <span>Copiar</span>
    `;
  }, 2000);
});

// --- Botão "Entendi" do modal ---
// Remove a classe "active" do overlay, tornando o modal invisível.
// classList.remove() remove uma classe sem afetar as demais.
closeModal.addEventListener("click", () => modalOverlay.classList.remove("active"));

// --- Clique fora do modal (no overlay escuro) ---
// Permite fechar o modal clicando na área escura ao redor dele.
modalOverlay.addEventListener("click", event => {
  // event.target é o elemento exato que foi clicado.
  // Se o clique foi diretamente no overlay (e não em um filho como o modal em si),
  // fecha o modal. Isso evita que clicar dentro do modal o feche acidentalmente.
  if (event.target === modalOverlay) {
    modalOverlay.classList.remove("active");
  }
});

// --- Tecla Escape do teclado ---
// Permite fechar o modal pressionando a tecla Escape, seguindo
// boas práticas de acessibilidade para janelas modais.
// O evento "keydown" é registrado no document inteiro (não em um elemento específico)
// para capturar qualquer tecla pressionada enquanto a página está em foco.
document.addEventListener("keydown", event => {
  // event.key contém o nome da tecla pressionada.
  if (event.key === "Escape") {
    modalOverlay.classList.remove("active");
  }
});

// --- Accordion do FAQ ---
// Garante que apenas uma pergunta fique aberta por vez.
// querySelectorAll retorna uma NodeList com todos os elementos
// que correspondem ao seletor CSS fornecido.
const faqItems = document.querySelectorAll(".faq details");

faqItems.forEach(item => {
  // O evento "toggle" é nativo do elemento <details> e dispara
  // sempre que ele é aberto ou fechado.
  item.addEventListener("toggle", () => {
    // Só executa a lógica se o item atual foi ABERTO (não fechado).
    if (item.open) {
      // Percorre todos os outros itens do FAQ.
      faqItems.forEach(otherItem => {
        // Fecha qualquer item que não seja o que acabou de ser aberto.
        // A comparação !== verifica se são objetos diferentes (não o mesmo elemento).
        if (otherItem !== item) {
          otherItem.open = false;
        }
      });
    }
  });
});


// =============================================================================
// 8. INICIALIZAÇÃO
// =============================================================================
// Código executado automaticamente quando o script é carregado,
// garantindo que a página já exiba uma senha válida ao ser aberta.
// =============================================================================

// Gera a primeira senha ao carregar a página, para que o usuário
// já encontre uma senha pronta sem precisar clicar em nada.
generatePassword();