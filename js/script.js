const passwordOutput = document.getElementById("passwordOutput");
const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");
const lengthRange = document.getElementById("lengthRange");
const lengthValue = document.getElementById("lengthValue");
const uppercase = document.getElementById("uppercase");
const lowercase = document.getElementById("lowercase");
const numbers = document.getElementById("numbers");
const symbols = document.getElementById("symbols");
const strengthFill = document.getElementById("strengthFill");
const strengthText = document.getElementById("strengthText");
const modalOverlay = document.getElementById("modalOverlay");
const modalPassword = document.getElementById("modalPassword");
const closeModal = document.getElementById("closeModal");
const modalCopyBtn = document.getElementById("modalCopyBtn");
const modalCopyText = document.getElementById("modalCopyText");

const charSets = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%&*()-_=+[]{};:,.?/"
};

function getRandomChar(chars) {
  const randomIndex = crypto.getRandomValues(new Uint32Array(1))[0] % chars.length;
  return chars[randomIndex];
}

function shuffleString(text) {
  const array = text.split("");

  for (let i = array.length - 1; i > 0; i--) {
    const randomIndex = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [array[i], array[randomIndex]] = [array[randomIndex], array[i]];
  }

  return array.join("");
}

function getSelectedOptions() {
  return [
    { checked: uppercase.checked, chars: charSets.uppercase },
    { checked: lowercase.checked, chars: charSets.lowercase },
    { checked: numbers.checked, chars: charSets.numbers },
    { checked: symbols.checked, chars: charSets.symbols }
  ].filter(option => option.checked);
}

function generatePassword() {
  const length = Math.max(12, Number(lengthRange.value));
  const selectedOptions = getSelectedOptions();

  if (selectedOptions.length === 0) {
    lowercase.checked = true;
    selectedOptions.push({ checked: true, chars: charSets.lowercase });
  }

  let password = "";
  let allChars = "";

  selectedOptions.forEach(option => {
    password += getRandomChar(option.chars);
    allChars += option.chars;
  });

  while (password.length < length) {
    password += getRandomChar(allChars);
  }

  passwordOutput.textContent = shuffleString(password);
  updateStrength(length, selectedOptions.length);
}

function updateStrength(length, selectedGroups) {
  let score = 0;

  if (length >= 12) score += 35;
  if (length >= 16) score += 25;
  if (length >= 24) score += 20;
  score += selectedGroups * 10;

  const finalScore = Math.min(score, 100);
  strengthFill.style.width = `${finalScore}%`;

  if (finalScore < 50) {
    strengthText.textContent = "Média";
    strengthText.style.color = "#9a6b00";
    strengthFill.style.background = "#c58a00";
  } else if (finalScore < 75) {
    strengthText.textContent = "Forte";
    strengthText.style.color = "#176b38";
    strengthFill.style.background = "#176b38";
  } else {
    strengthText.textContent = "Muito forte";
    strengthText.style.color = "#176b38";
    strengthFill.style.background = "#176b38";
  }
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    const temporaryInput = document.createElement("input");
    temporaryInput.value = text;
    document.body.appendChild(temporaryInput);
    temporaryInput.select();
    document.execCommand("copy");
    temporaryInput.remove();
  }
}

async function copyPassword() {
  const password = passwordOutput.textContent;
  await copyToClipboard(password);
  modalPassword.textContent = password;
  modalOverlay.classList.add("active");
}

lengthRange.addEventListener("input", () => {
  lengthValue.textContent = lengthRange.value;
  generatePassword();
});

[uppercase, lowercase, numbers, symbols].forEach(input => {
  input.addEventListener("change", generatePassword);
});

generateBtn.addEventListener("click", generatePassword);
copyBtn.addEventListener("click", copyPassword);

modalCopyBtn.addEventListener("click", async () => {
  await copyToClipboard(modalPassword.textContent);

  modalCopyBtn.classList.add("copied");
  modalCopyBtn.innerHTML = `
    <svg viewBox="0 0 24 24" fill="#176b38" stroke="#176b38" stroke-width="2">
      <circle cx="12" cy="12" r="10"></circle>
      <path d="M8 12l2.5 2.5L16 9" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path>
    </svg>
    <span>Copiado</span>
  `;

  setTimeout(() => {
    modalCopyBtn.classList.remove("copied");
    modalCopyBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="9" y="9" width="13" height="13"></rect>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
      </svg>
      <span>Copiar</span>
    `;
  }, 2000);
});

closeModal.addEventListener("click", () => modalOverlay.classList.remove("active"));

modalOverlay.addEventListener("click", event => {
  if (event.target === modalOverlay) {
    modalOverlay.classList.remove("active");
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    modalOverlay.classList.remove("active");
  }
});

const faqItems = document.querySelectorAll(".faq details");

faqItems.forEach(item => {
  item.addEventListener("toggle", () => {
    if (item.open) {
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.open = false;
        }
      });
    }
  });
});

generatePassword();
