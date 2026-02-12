// Funções globais para todas as páginas

const { use } = require("react");

// ========== LOGIN & CADASTRO ==========
// Validação de confirmação de senha (usada no login e cadastro)
function conferesenha() {
  const senha = document.querySelector('input[name="senha"]');
  const confirma = document.querySelector('input[name="confirma"]');
  if (senha && confirma) {
    if (confirma.value === senha.value) {
      confirma.setCustomValidity('');
    } else {
      confirma.setCustomValidity('As senhas não coincidem.');
    }
  }
}
// Alternar visibilidade da senha (usada no login e cadastro)
function toggleSenha() {
  const input1 = document.getElementById("senha");
  const input2 = document.getElementById("confirma");
  const icone = document.getElementById("iconeOlho");
  if (input1 && input2 && icone) {
    if (input2.type === "password" && input1.type === "password") {
      input2.type = "text";
      input1.type = "text";
      icone.classList.remove("fa-eye");
      icone.classList.add("fa-eye-slash");
    } else {
      input2.type = "password";
      input1.type = "password";
      icone.classList.remove("fa-eye-slash");
      icone.classList.add("fa-eye");
    }
  }
}

// ========== CADASTRO ==========
// CPF format/validation (Cadastro)
function formatCPFRaw(value) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (!digits) return "";
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9)
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
}
function setCaretByDigitIndex(input, digitIndex) {
  const value = input.value;
  let pos = 0;
  let counted = 0;
  while (pos < value.length && counted < digitIndex) {
    if (/\d/.test(value[pos])) counted++;
    pos++;
  }
  input.setSelectionRange(pos, pos);
}
function validateCPF(value) {
  if (!value) return false;
  const cpf = value.replace(/\D/g, "");
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  // Lista de CPFs inválidos conhecidos (sequenciais, etc)
  const invalidCpfs = [
    '12345678909', '01234567890', '11111111111', '22222222222', '33333333333',
    '44444444444', '55555555555', '66666666666', '77777777777', '88888888888', '99999999999', '00000000000',
    '12345678900', '12345678988', '98765432100', '01234567891'
  ];
  if (invalidCpfs.includes(cpf)) return false;
  let sum = 0;
  let rest;
  for (let i = 1; i <= 9; i++) sum += parseInt(cpf.substring(i - 1, i)) * (11 - i);
  rest = (sum * 10) % 11;
  if ((rest === 10) || (rest === 11)) rest = 0;
  if (rest !== parseInt(cpf.substring(9, 10))) return false;
  sum = 0;
  for (let i = 1; i <= 10; i++) sum += parseInt(cpf.substring(i - 1, i)) * (12 - i);
  rest = (sum * 10) % 11;
  if ((rest === 10) || (rest === 11)) rest = 0;
  if (rest !== parseInt(cpf.substring(10, 11))) return false;
  return true;
}
// CPF input listeners (Cadastro)
document.addEventListener('DOMContentLoaded', function() {
  const cpfInput = document.getElementById("cpf");
  if (cpfInput) {
    cpfInput.addEventListener("input", (e) => {
      const input = e.target;
      const raw = input.value;
      const selectionStart = input.selectionStart ?? raw.length;
      const digitsBeforeCursor = (raw.slice(0, selectionStart).match(/\d/g) || []).length;
      const formatted = formatCPFRaw(raw);
      input.value = formatted;
      setCaretByDigitIndex(input, digitsBeforeCursor);
    });
    cpfInput.addEventListener("paste", (e) => {
      setTimeout(() => {
        cpfInput.value = formatCPFRaw(cpfInput.value);
      }, 0);
    });
    cpfInput.addEventListener("blur", () => {
      cpfInput.value = formatCPFRaw(cpfInput.value);
      const valid = validateCPF(cpfInput.value);
      if (!valid) {
        cpfInput.classList.add("invalid");
        cpfInput.classList.remove("valid");
        cpfInput.setCustomValidity("CPF inválido");
      } else {
        cpfInput.classList.add("valid");
        cpfInput.classList.remove("invalid");
        cpfInput.setCustomValidity("");
      }
    });
  }
});

// ========== FORMATAÇÃO AUTOMÁTICA: AGÊNCIA E CONTA CORRENTE (LOGIN) ==========

// Funções de formatação para agência e conta corrente
function formatAgencia(value) {
  const digits = value.replace(/\D/g, "").slice(0, 5);
  if (!digits) return "";
  if (digits.length <= 4) return digits;
  return `${digits.slice(0, 4)}-${digits.slice(4)}`;
}

function formatContaCorrente(value) {
  const digits = value.replace(/\D/g, "").slice(0, 6);
  if (!digits) return "";
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

// ========== FORMATAÇÃO AUTOMÁTICA: AGÊNCIA E CONTA CORRENTE (LOGIN) ==========
document.addEventListener('DOMContentLoaded', function() {
  // Formatar agência (5 dígitos com máscara 0000-0)
  const agenciaInput = document.getElementById("agencia");
  if (agenciaInput) {
    agenciaInput.addEventListener("input", (e) => {
      e.target.value = formatAgencia(e.target.value);
    });
    agenciaInput.addEventListener("paste", (e) => {
      setTimeout(() => {
        agenciaInput.value = formatAgencia(agenciaInput.value);
      }, 0);
    });
  }
  // Formatar conta corrente (6 dígitos com máscara 00000-0)
  const contaInput = document.getElementById("contacorrente");
  if (contaInput) {
    contaInput.addEventListener("input", (e) => {
      e.target.value = formatContaCorrente(e.target.value);
    });
    contaInput.addEventListener("paste", (e) => {
      setTimeout(() => {
        contaInput.value = formatContaCorrente(contaInput.value);
      }, 0);
    });
  }
});



// ========== HOMEPAGE & SALDO ==========
// Carrossel slides (Homepage e Saldo)
document.addEventListener('DOMContentLoaded', function() {
  const slides = document.querySelector('.slides');
  const totalSlides = document.querySelectorAll('.slide').length;
  let currentIndex = 0;
  if (slides && totalSlides > 0) {
    function showSlide(index) {
      slides.style.transform = `translateX(-${index * 100}%)`;
    }
    const nextBtn = document.querySelector('.next');
    const prevBtn = document.querySelector('.prev');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % totalSlides;
        showSlide(currentIndex);
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
        showSlide(currentIndex);
      });
    }
    setInterval(() => {
      currentIndex = (currentIndex + 1) % totalSlides;
      showSlide(currentIndex);
    }, 5000); // Slides will auto-advance every 5 seconds
  }
});

// Outras funções globais podem ser adicionadas aqui


// ========== BACKEND ==========

// Cadastro matriz exemplo (Cadastro)
let matriz = [];
function cadastro() {
  let user = document.querySelector('input[name="username"]');
  let email = document.querySelector('input[name="Email"]');
  let cpf = document.querySelector('input[name="cpf"]');
  let senha = document.querySelector('input[name="senha"]');

  let contacorrente = Math.floor(100000 + Math.random() * 900000); // Gera conta corrente aleatória de 6 dígitos
  let agencia = Math.floor(10000 + Math.random() * 90000); // Gera agência aleatória de 5 dígitos

  // Verifica se já existe uma combinação de agência e conta corrente na matriz
  let existe = matriz.some(item => item[1] == agencia && item[2] == contacorrente);
  while (existe) {
    contacorrente = Math.floor(100000 + Math.random() * 900000);
    agencia = Math.floor(10000 + Math.random() * 90000);
    existe = matriz.some(item => item[0] == agencia && item[1] == contacorrente);
  }

 
  if (user && email && cpf && senha) {
    matriz.push([agencia, contacorrente, user.value, email.value, cpf.value, senha.value]);
    matriz.forEach((linha, index) => {
      console.log(`Registro ${index + 1}: ${linha}`);
      console.log('\nUser: ', userId);
    });
  }
}

function entrar() {
  let agenciaInput = document.getElementById("agencia").value.replace(/\D/g, "");
  let contaInput = document.getElementById("contacorrente").value.replace(/\D/g, "");
  let senhaInput = document.getElementById("senha").value;
  let encontrado = false;
  for (let i = 0; i < matriz.length; i++) {
    for (let x = 0; x < matriz[i].length; x++) {
      let registro = matriz[i];
      if (registro[0] === agenciaInput && registro[1] === contaInput && registro[5] === senhaInput) {
        

}
}}

/* Admin Acc */
matriz.push(['00000', '000000', 'admin', 'admin@admin.com', '000.000.000-00', 'admin123']);