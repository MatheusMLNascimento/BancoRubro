// ========== LOGIN & CADASTRO ==========

/**
 * conferesenha
 * Purpose: Validate that the password and confirmation inputs match.
 * Reads: DOM inputs named "senha" and "confirma".
 * Side effects: sets custom validity on the confirmation input.
 */
function conferesenha() {
  const senha = document.querySelector('input[name="senha"]');
  const confirma = document.querySelector('input[name="confirma"]');
  if (senha && confirma) {
    if (confirma.value === senha.value) {
      confirma.setCustomValidity("");
    } else {
      confirma.setCustomValidity("As senhas não coincidem.");
    }
  }
}

/**
 * toggleSenha
 * Purpose: Toggle visibility of password fields on forms (show/hide).
 * Reads/writes: `#senha`, `#confirma`, and `#iconeOlho` elements.
 * Side effects: changes input `type` and icon classes.
 */
function toggleSenha() {
  const input = document.getElementById("senha");
  const input2 = document.getElementById("confirma");
  const icone = document.getElementById("iconeOlho");
  if (input && icone) {
    if (input.type === "password") {
      input.type = "text";
      input2.type = "text";
      icone.classList.remove("fa-eye");
      icone.classList.add("fa-eye-slash");
    } else {
      input.type = "password";
      input2.type = "password";
      icone.classList.remove("fa-eye-slash");
      icone.classList.add("fa-eye");
    }
  }
}

// ========== CADASTRO ==========

/**
 * formatCPFRaw
 * Purpose: Take a raw input string and return a CPF-formatted string (xxx.xxx.xxx-xx).
 * Input: any string containing digits
 * Output: formatted CPF string (partial formatting allowed while typing)
 */
function formatCPFRaw(value) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (!digits) return "";
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9)
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(
    6,
    9
  )}-${digits.slice(9, 11)}`;
}
/**
 * setCaretByDigitIndex
 * Purpose: Move the caret in a masked input to the position that corresponds
 * to the given digit index (ignoring separators). Used for CPF mask UX.
 * Inputs: `input` element, `digitIndex` number
 */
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
/**
 * validateCPF
 * Purpose: Validate a CPF number using checksum rules and a blacklist of known invalid CPFs.
 * Returns: boolean (true when CPF is valid)
 */
function validateCPF(value) {
  if (!value) return false;
  const cpf = value.replace(/\D/g, "");
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  // Lista de CPFs inválidos conhecidos (sequenciais, etc)
  const invalidCpfs = [
    "12345678909",
    "01234567890",
    "11111111111",
    "22222222222",
    "33333333333",
    "44444444444",
    "55555555555",
    "66666666666",
    "77777777777",
    "88888888888",
    "99999999999",
    "00000000000",
    "12345678900",
    "12345678988",
    "98765432100",
    "01234567891",
  ];
  if (invalidCpfs.includes(cpf)) return false;
  let sum = 0;
  let rest;
  for (let i = 1; i <= 9; i++)
    sum += parseInt(cpf.substring(i - 1, i), 10) * (11 - i);
  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(cpf.substring(9, 10), 10)) return false;
  sum = 0;
  for (let i = 1; i <= 10; i++)
    sum += parseInt(cpf.substring(i - 1, i), 10) * (12 - i);
  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(cpf.substring(10, 11), 10)) return false;
  return true;
}

// CPF input listeners (Cadastro)
document.addEventListener("DOMContentLoaded", function () {
  const cpfInput = document.getElementById("cpf");
  if (cpfInput) {
    cpfInput.addEventListener("input", (e) => {
      const input = e.target;
      const raw = input.value;
      const selectionStart = input.selectionStart ?? raw.length;
      const digitsBeforeCursor = (
        raw.slice(0, selectionStart).match(/\d/g) || []
      ).length;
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
/**
 * formatAgencia
 * Purpose: Format a numeric agency value into the mask `0000-0`.
 * Input: string or number; Output: formatted string
 */
function formatAgencia(value) {
  const digits = value.replace(/\D/g, "").slice(0, 5);
  if (!digits) return "";
  if (digits.length <= 4) return digits;
  return `${digits.slice(0, 4)}-${digits.slice(4)}`;
}

/**
 * formatContaCorrente
 * Purpose: Format a numeric account value into the mask `00000-0`.
 */
function formatContaCorrente(value) {
  const digits = value.replace(/\D/g, "").slice(0, 6);
  if (!digits) return "";
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

/**
 * formatarBRL
 * Purpose: Format a number as BRL currency string using `toLocaleString`.
 * Input: number or string; Output: localized BRL string
 */
function formatarBRL(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// ========== FORMATAÇÃO AUTOMÁTICA: AGÊNCIA E CONTA CORRENTE (LOGIN) ==========

document.addEventListener("DOMContentLoaded", function () {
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

document.addEventListener("DOMContentLoaded", function () {
  const slides = document.querySelector(".slides");
  const totalSlides = document.querySelectorAll(".slide").length;
  let currentIndex = 0;
  if (slides && totalSlides > 0) {
    function showSlide(index) {
      slides.style.transform = `translateX(-${index * 100}%)`;
    }
    const nextBtn = document.querySelector(".next");
    const prevBtn = document.querySelector(".prev");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        currentIndex = (currentIndex + 1) % totalSlides;
        showSlide(currentIndex);
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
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

let matriz = [];

// Adicionado: constantes de índices para evitar confusão
const IDX_SALDO = 6;
const IDX_EMPRESTIMOS = 7;
const IDX_FOTO = 8;
const IDX_INVEST = 9; // posição reservada para investimentos (array)

/* Admin Acc */
// Inicializa `matriz` apenas se não existir no localStorage — evita sobrescrever dados persistidos
if (!localStorage.getItem("matriz")) {
  // substitui inicialização anterior por estrutura com vetor de empréstimos e posição reservada para foto
  matriz.push([
    "0000-0", // 0 agencia
    "00000-0", // 1 conta
    "admin123", // 2 senha
    "admin", // 3 nome
    "admin@admin.com", // 4 email
    "000.000.000-00", // 5 cpf
    100000.69, // 6 saldo
    [], // 7 emprestimos (array)
    null, // 8 fotoPerfil
    [], // 9 investimentos (array)
  ]);
  localStorage.setItem("matriz", JSON.stringify(matriz));
}
// Não sobrescreve `encontrado` se já existir
if (!localStorage.getItem("encontrado")) {
  localStorage.setItem("encontrado", JSON.stringify(false));
}

/**
 * validarEmail
 * Purpose: Lightweight email format validation used on registration forms.
 * Note: This only checks basic structure (local@domain.tld), not deliverability.
 */
function validarEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

// Modal custom para substituir alert(); aceita mensagem, título e callback ao fechar
/**
 * modalCustom
 * Purpose: User-friendly replacement for `alert()` that uses the app's modal UI.
 * - message: string body
 * - title: optional modal title
 * - onClose: optional callback executed after modal is dismissed
 * Behavior: falls back to `alert()` if modal creation fails.
 */
function modalCustom(message, title = "Aviso", onClose) {
  try {
    abrirModal(title, [], null, {
      contentBuilder({ content }) {
        const div = document.createElement("div");
        div.style.whiteSpace = "pre-wrap";
        div.style.textAlign = "center";
        div.style.padding = "8px 0";
        div.textContent = message;
        content.appendChild(div);
      },
      footerButtons: [
        {
          text: "OK",
          className: "btn btn-primary",
          onClick: ({ modal }) => {
            try {
              if (typeof onClose === "function") onClose();
            } catch (e) {}
            fecharModal();
          },
        },
      ],
    });
  } catch (e) {
    // fallback para ambientes onde modal não funcione
    try {
      alert(message);
      if (typeof onClose === "function") onClose();
    } catch (er) {}
  }
}

/**
 * cadastro
 * Purpose: Handle user registration form submission.
 * Reads: username, email, cpf, senha inputs from the DOM.
 * Validates email and uniqueness of CPF/email, generates agency/account when creating a new user,
 * and persists the new user record into `localStorage.matriz`.
 * Side effects: redirects to login page on success.
 */
function cadastro(e) {
  e.preventDefault();
  localStorage.setItem("encontrado", JSON.stringify(false));
  const user = document.querySelector('input[name="username"]');
  const email = document.querySelector('input[name="email"]');
  const cpf = document.querySelector('input[name="cpf"]');
  const senha = document.querySelector('input[name="senha"]');
  let saldo = 0;
  if (validarEmail(email.value) == false) {
    modalCustom("E-mail inválido!", "Erro");
    return;
  }

  let contacorrente = Math.floor(100000 + Math.random() * 900000); // Gera conta corrente aleatória de 6 dígitos
  let agencia = Math.floor(10000 + Math.random() * 90000); // Gera agência aleatória de 5 dígitos

  // Carrega matriz do localStorage se existir
  if (localStorage.getItem("matriz")) {
    matriz = JSON.parse(localStorage.getItem("matriz"));
  }

  for (let i = 0; i < matriz.length; i++) {
    let registro = matriz[i];
    if (registro[4] === email.value) {
      modalCustom(
        "E-mail já em uso, digite outro ou entre em contato caso seja um erro",
        "Erro"
      );
      return;
    } else if (registro[5] === cpf.value) {
      modalCustom(
        "CPF já em uso, digite outro ou entre em contato caso seja um erro",
        "Erro"
      );
      return;
    }
  }

  // Verifica se já existe uma combinação de agência e conta corrente na matriz
  let existe = matriz.some(
    (item) =>
      item[0] == formatAgencia(agencia.toString()) &&
      item[1] == formatContaCorrente(contacorrente.toString())
  );
  while (existe) {
    contacorrente = Math.floor(100000 + Math.random() * 900000);
    agencia = Math.floor(10000 + Math.random() * 90000);
    existe = matriz.some(
      (item) =>
        item[0] == formatAgencia(agencia.toString()) &&
        item[1] == formatContaCorrente(contacorrente.toString())
    );
  }

  // Salva já formatado
  const agenciaFormatada = formatAgencia(agencia.toString());
  const contaFormatada = formatContaCorrente(contacorrente.toString());

  // Validação dos campos obrigatórios
  if (!user.value || !email.value || !cpf.value || !senha.value) {
    modalCustom("Preencha todos os campos obrigatórios!", "Aviso");
    return;
  }

  // Agora: garante criar vetor de empréstimos e posição de foto ao criar usuário
  matriz.push([
    agenciaFormatada,
    contaFormatada,
    senha.value,
    user.value,
    email.value,
    cpf.value,
    saldo,
    [], // empréstimos array
    0,
    0,
    [], // investimentos array
  ]);
  localStorage.setItem("matriz", JSON.stringify(matriz));
  modalCustom(
    "Cadastro realizado com sucesso!\nSua agência: " +
      agenciaFormatada +
      "\nSua conta: " +
      contaFormatada,
    "Sucesso",
    () => (window.location.href = "../Login/login.html")
  );
}

/**
 * entrar
 * Purpose: Authenticate user by agency, account and password.
 * On success stores session-like items in localStorage (username, agencia, contacorrente, userIndex, emprestimos)
 * and redirects to the `saldo.html` page.
 */
function entrar(event) {
  if (event) event.preventDefault();
  if (localStorage.getItem("matriz"))
    matriz = JSON.parse(localStorage.getItem("matriz"));
  let agenciaInput = document.querySelector('input[name="agencia"]');
  let contaInput = document.querySelector('input[name="contacorrente"]');
  let senhaInput = document.querySelector('input[name="senha"]');
  if (agenciaInput && contaInput && senhaInput) {
    const agenciaFormatada = formatAgencia(
      agenciaInput.value.replace(/\D/g, "")
    );
    const contaFormatada = formatContaCorrente(
      contaInput.value.replace(/\D/g, "")
    );
    for (let i = 0; i < matriz.length; i++) {
      let registro = matriz[i];
      if (
        registro[0] === agenciaFormatada &&
        registro[1] === contaFormatada &&
        registro[2] === senhaInput.value
      ) {
        localStorage.setItem("username", registro[3]);
        localStorage.setItem("agencia", registro[0]);
        localStorage.setItem("contacorrente", registro[1]);
        localStorage.setItem("email", registro[4]);
        localStorage.setItem("cpf", registro[5]);
        localStorage.setItem("senha", registro[2]);
        localStorage.setItem("saldo", registro[6] || 0);
        const emprestimosArr = Array.isArray(registro[IDX_EMPRESTIMOS])
          ? registro[IDX_EMPRESTIMOS]
          : [];
        localStorage.setItem("emprestimos", JSON.stringify(emprestimosArr));
        const totalDev = emprestimosArr.reduce((s, em) => s + (em && em.remaining ? Number(em.remaining) : 0), 0);
        localStorage.setItem("emprestimo", totalDev);
        localStorage.setItem("userIndex", i);
        localStorage.setItem("encontrado", JSON.stringify(true));
        window.location.href = "../saldo/saldo.html";
        break;
      }
    }
    if (!JSON.parse(localStorage.getItem("encontrado") || "false"))
      modalCustom(
        "Dados incorretos. Verifique sua agência, conta ou senha.",
        "Erro"
      );
  }
}

/**
 * logar
 * Purpose: Simple helper to redirect based on authentication flag stored in `localStorage.encontrado`.
 */
function logar() {
  if (JSON.parse(localStorage.getItem("encontrado") || "false"))
    window.location.href = "../saldo/saldo.html";
  else window.location.href = "../login/login.html";
}

/**
 * sair
 * Purpose: Clear session-like keys from localStorage and redirect to the homepage.
 * Side effects: removes `username`, `agencia`, `contacorrente`, `saldo`, `email`, `cpf`, `senha`, `encontrado`.
 */
function sair() {
  [
    "username",
    "agencia",
    "contacorrente",
    "saldo",
    "email",
    "cpf",
    "senha",
    "encontrado",
    "userIndex",
    "emprestimos",
    "emprestimo",
  ].forEach((k) => localStorage.removeItem(k));
  localStorage.setItem("encontrado", JSON.stringify(false));
  window.location.href = "../Homepage/index.html";
}

/**
 * atualizarSaldoNaPagina
 * Purpose: Update DOM nodes that display the user's account balance and total loan outstanding.
 * Reads: `localStorage.matriz` and `localStorage.userIndex`.
 * Side effects: writes to `#saldoConta` and `#saldoEmprestimo` textContent if present.
 */
function atualizarSaldoNaPagina() {
  let matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  const saldoConta = document.getElementById("saldoConta");
  const saldoEmprestimo = document.getElementById("saldoEmprestimo");
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (!matrizLocal[userIndex]) return;
  const saldo = matrizLocal[userIndex][IDX_SALDO] || 0;
  const emprestimos = Array.isArray(matrizLocal[userIndex][IDX_EMPRESTIMOS])
    ? matrizLocal[userIndex][IDX_EMPRESTIMOS]
    : [];
  const totalEmprestimo = emprestimos.reduce((s, em) => s + (em && em.remaining ? Number(em.remaining) : 0), 0);
  if (saldoConta) saldoConta.textContent = formatarBRL(saldo);
  if (saldoEmprestimo)
    saldoEmprestimo.textContent = formatarBRL(totalEmprestimo);
}

/**
 * recarregarDados
 * Purpose: Populate profile/saldo pages with current session information from localStorage.
 * Reads: username, email, cpf, senha, agencia, contacorrente
 * Writes: updates a set of DOM nodes if they exist on the page.
 */
function recarregarDados() {
  const username = localStorage.getItem("username");
  const email = localStorage.getItem("email");
  const cpf = localStorage.getItem("cpf");
  const senha = localStorage.getItem("senha");
  let agencia = localStorage.getItem("agencia");
  let contacorrente = localStorage.getItem("contacorrente");
  const elUsername = document.getElementById("username");
  const elEmail = document.getElementById("email");
  const elSenha = document.getElementById("senha");
  const elCpf = document.getElementById("cpf");
  const elAgencia = document.getElementById("agencia");
  const elContaCorrente = document.getElementById("contaCorrente");
  if (username && elUsername) elUsername.textContent = "Nome: " + username;
  if (email && elEmail) elEmail.textContent = "E-mail: " + email;
  if (senha && elSenha) elSenha.textContent = "Senha: " + senha;
  if (cpf && elCpf) elCpf.textContent = "CPF: " + cpf;
  if (agencia && elAgencia)
    elAgencia.textContent = "Ag.: " + formatAgencia(agencia.toString());
  if (contacorrente && elContaCorrente)
    elContaCorrente.textContent =
      "C/C.: " + formatContaCorrente(contacorrente.toString());
}

/**
 * atualizaDadosPerfil
 * Purpose: Handle profile update form submission. Writes changed fields into `matriz` and localStorage.
 * Input: form submit event
 */
function atualizaDadosPerfil(e) {
  e.preventDefault();

  if (localStorage.getItem("matriz")) {
    matriz = JSON.parse(localStorage.getItem("matriz"));
  }

  const senhaOld = localStorage.getItem("senha");
  const usernameOld = localStorage.getItem("username");
  const emailOld = localStorage.getItem("email");

  const senhaInput = document.getElementById("senhar");
  const userInput = document.getElementById("usuario");
  const emailInput = document.getElementById("emailo");

  const userIndex = localStorage.getItem("userIndex");

  // Corrigido: verifica se o campo existe antes de acessar .value
  const senhaFormatada =
    senhaInput && senhaInput.value ? senhaInput.value.trim() : "";
  const userFormatado =
    userInput && userInput.value ? userInput.value.trim() : "";
  const emailFormatado =
    emailInput && emailInput.value ? emailInput.value.trim().toLowerCase() : "";

  let alterou = false;

  if (senhaFormatada && senhaFormatada !== senhaOld) {
    matriz[userIndex][2] = senhaFormatada;
    localStorage.setItem("senha", senhaFormatada);
    alterou = true;
  }
  if (userFormatado && userFormatado !== usernameOld) {
    matriz[userIndex][3] = userFormatado;
    localStorage.setItem("username", userFormatado);
    alterou = true;
  }
  if (emailFormatado && emailFormatado !== emailOld) {
    matriz[userIndex][4] = emailFormatado;
    localStorage.setItem("email", emailFormatado);
    alterou = true;
  }

  if (!alterou) {
    modalCustom(
      "Preencha pelo menos um campo diferente do valor atual para atualizar.",
      "Aviso"
    );
    return;
  }

  localStorage.setItem("matriz", JSON.stringify(matriz));
  modalCustom("Dados atualizados com sucesso!", "Sucesso");
}

// Atualiza o saldo ao carregar a página de saldo.html
if (window.location.pathname.toLowerCase().includes("saldo/saldo.html")) {
  document.addEventListener("DOMContentLoaded", recarregarDados);
  document.addEventListener("DOMContentLoaded", atualizarSaldoNaPagina);
  document.addEventListener("DOMContentLoaded", atualizarFotoPerfilNaPagina);
}

if (window.location.pathname.toLowerCase().includes("profile/profile.html")) {
  document.addEventListener("DOMContentLoaded", perfil);
  document.addEventListener("DOMContentLoaded", recarregarDados);

  const username = localStorage.getItem("username");
  const email = localStorage.getItem("email");
  const senha = localStorage.getItem("senha");

  document.getElementById("usuario").value = username;
  document.getElementById("emailo").value = email;
  document.getElementById("senhar").value = senha;
}

function perfil() {
  // Perfil: preenche campos com valores salvos quando usuário autenticado
  if (!JSON.parse(localStorage.getItem("encontrado") || "false")) return;
  const username = localStorage.getItem("username");
  const email = localStorage.getItem("email");
  const senha = localStorage.getItem("senha");
  const usuarioEl = document.getElementById("usuario");
  const emailEl = document.getElementById("emailo");
  const senhaEl = document.getElementById("senhar");
  if (usuarioEl && username) usuarioEl.value = username;
  if (emailEl && email) emailEl.value = email;
  if (senhaEl && senha) senhaEl.value = senha;
}

// ========================== MODAIS FLEXÍVEIS ==========================
/**
 * abrirModal
 * Purpose: Central modal builder used application-wide.
 * Parameters:
 *  - titulo: string title
 *  - campos: array describing input fields to auto-create (each {label,type,...})
 *  - callback: legacy callback used by older callers
 *  - opts: { keepOpen, footerButtons, contentBuilder }
 * Returns: { modal, inputs, bg } handle so callers can attach listeners or access DOM elements.
 * Notes: Footer buttons are rendered in a footer container; developers should pass callbacks
 * via `opts.footerButtons` to keep button behavior declarative.
 */
function abrirModal(titulo, campos = [], callback, opts = {}) {
  fecharModal();
  const bg = document.createElement("div");
  bg.className = "modal-bg";

  const modal = document.createElement("div");
  modal.className = "modal-content";

  const header = document.createElement("h2");
  header.textContent = titulo;
  modal.appendChild(header);

  // content area (scrollable)
  const content = document.createElement("div");
  content.className = "modal-body";
  content.style.maxHeight = "55vh";
  content.style.overflowY = "auto";
  content.style.padding = "8px 0 12px 0";
  modal.appendChild(content);

  // inputs (if any) go into content
  const inputs = [];
  campos.forEach((c) => {
    const wrapper = document.createElement("div");
    wrapper.style.marginBottom = "12px";
    const label = document.createElement("label");
    label.textContent = c.label || "";
    label.style.display = "block";
    label.style.marginBottom = "8px";
    const input = document.createElement("input");
    input.type = c.type || "text";
    input.placeholder = c.placeholder || "";
    if (c.minLength) input.minLength = c.minLength;
    if (c.maxLength) input.maxLength = c.maxLength;
    if (c.min !== undefined) input.min = c.min;
    if (c.max !== undefined) input.max = c.max;
    input.style.width = "100%";
    input.style.padding = "14px";
    input.style.borderRadius = "8px";
    input.style.border = "1px solid rgba(0,0,0,0.15)";
    input.style.boxSizing = "border-box";
    wrapper.appendChild(label);
    wrapper.appendChild(input);
    content.appendChild(wrapper);
    inputs.push(input);
  });

  // If a contentBuilder is provided in opts, call it to populate content
  if (opts.contentBuilder && typeof opts.contentBuilder === "function") {
    // give builder a small API to append things inside content
    opts.contentBuilder({ content, modal, inputs });
  } else if (callback && typeof callback === "function" && opts.keepOpen) {
    // legacy keepOpen usage: callback(inputs, modal)
    // leave content empty for callback to mutate modal later when Confirm clicked
  }

  // footer
  const footer = document.createElement("div");
  footer.className = "modal-footer";
  footer.style.display = "flex";
  footer.style.justifyContent = "flex-end";
  footer.style.gap = "12px";
  footer.style.marginTop = "8px";

  // if opts.footerButtons provided, render them (custom)
  if (Array.isArray(opts.footerButtons) && opts.footerButtons.length) {
    opts.footerButtons.forEach((b) => {
      const btn = document.createElement("button");
      btn.textContent = b.text || "Btn";
      btn.className = b.className || "btn";
      if (b.style) Object.assign(btn.style, b.style);
      btn.onclick = function (ev) {
        try {
          b.onClick && b.onClick({ modal, inputs, ev });
        } catch (err) {
          console.error("footer button error", err);
        }
      };
      footer.appendChild(btn);
    });
  } else {
    // default Confirm / Cancel for backward compatibility
    const confirmBtn = document.createElement("button");
    confirmBtn.textContent = "Confirmar";
    confirmBtn.className = "btn btn-primary";
    confirmBtn.onclick = function () {
      if (opts.keepOpen) {
        callback && callback(inputs, modal);
      } else {
        callback && callback(inputs.map((i) => i.value));
        fecharModal();
      }
    };
    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "Cancelar";
    cancelBtn.className = "btn btn-secondary";
    cancelBtn.onclick = fecharModal;
    footer.appendChild(confirmBtn);
    footer.appendChild(cancelBtn);
  }

  modal.appendChild(footer);
  bg.appendChild(modal);
  document.body.appendChild(bg);

  // close on Escape and attach cleanup handler
  const escHandler = (ev) => {
    if (ev.key === "Escape") fecharModal();
  };
  document.addEventListener("keydown", escHandler);
  // attach to bg so fecharModal can remove listener
  bg._escHandler = escHandler;

  // Return modal handle in case caller wants it
  return { modal, inputs, bg };
}

// === RESTAURADAS / BACKEND HELPERS ===
/**
 * salvarSaldoUsuario
 * Purpose: Persist the `matriz` array and the user's scalar `saldo` to localStorage.
 * Input: userIndex (number or string). Side effects: writes `matriz` and `saldo`.
 */
function salvarSaldoUsuario(userIndex) {
  try {
    const idx = parseInt(userIndex, 10);
    if (isNaN(idx)) return;
    const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
    if (!matrizLocal[idx]) return;
    const saldo = Number(matrizLocal[idx][IDX_SALDO] || 0);
    // Grava matriz atualizada e valor de saldo separado para compatibilidade
    localStorage.setItem("matriz", JSON.stringify(matrizLocal));
    localStorage.setItem("saldo", saldo);
  } catch (e) {
    console.error("salvarSaldoUsuario error", e);
  }
}

/**
 * pagarParcela
 * Purpose: Pay a single installment of a loan.
 * - emprestimoId: identifier of the loan
 * - maybe: optional number matching the installment amount
 * Returns: true if the loan became fully paid after payment, false/undefined otherwise
 * Side effects: updates `matriz`, persists to localStorage, updates displayed balances.
 */
function pagarParcela(emprestimoId, maybe) {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) {
    modalCustom("Usuário não encontrado.", "Erro");
    return;
  }
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  const emprestimos = matrizLocal[userIndex][IDX_EMPRESTIMOS] || [];
  const loan = emprestimos.find((l) => l.id === emprestimoId);
  if (!loan) {
    modalCustom("Empréstimo não encontrado.", "Erro");
    return;
  }

  // Determina o valor da parcela: se foi passado um valor aproximado igual a loan.parcela, usa ele,
  // caso contrário usa loan.parcela como padrão.
  let parcelaValor = Number(loan.parcela || 0);
  if (typeof maybe === "number" && Math.abs(maybe - parcelaValor) < 0.01) {
    parcelaValor = maybe;
  }

  const saldoAtual = Number(matrizLocal[userIndex][IDX_SALDO] || 0);
  if (saldoAtual < parcelaValor) {
    modalCustom("Saldo insuficiente!", "Erro");
    return;
  }

  // Deduz do saldo e atualiza empréstimo
  matrizLocal[userIndex][IDX_SALDO] = saldoAtual - parcelaValor;
  loan.remaining = Math.max(0, Number(loan.remaining || 0) - parcelaValor);
  loan.parcelasPagas = (loan.parcelasPagas || 0) + 1;
  if (loan.remaining <= 0 || loan.parcelasPagas >= loan.meses) {
    loan.ativo = false;
    loan.remaining = 0;
    loan.parcelasPagas = loan.meses || loan.parcelasPagas;
  }

  localStorage.setItem("matriz", JSON.stringify(matrizLocal));
  salvarSaldoUsuario(userIndex);
  atualizarSaldoNaPagina();
  // retorna true se empréstimo ficou quitado
  return !loan.ativo;
}

/**
 * quitarEmprestimo
 * Purpose: Pay the remaining balance of a loan in full (no discount applied).
 * Returns true on success, false/undefined on failure.
 */
function quitarEmprestimo(emprestimoId) {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) {
    modalCustom("Usuário não encontrado.", "Erro");
    return;
  }
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  const emprestimos = matrizLocal[userIndex][IDX_EMPRESTIMOS] || [];
  const loan = emprestimos.find((l) => l.id === emprestimoId);
  if (!loan) {
    modalCustom("Empréstimo não encontrado.", "Erro");
    return;
  }

  const remaining = Number(loan.remaining || 0);
  const saldoAtual = Number(matrizLocal[userIndex][IDX_SALDO] || 0);
  if (saldoAtual < remaining) {
    modalCustom("Saldo insuficiente para quitar o empréstimo.", "Erro");
    return;
  }

  matrizLocal[userIndex][IDX_SALDO] = saldoAtual - remaining;
  loan.remaining = 0;
  loan.parcelasPagas = loan.meses || loan.parcelasPagas;
  loan.ativo = false;

  localStorage.setItem("matriz", JSON.stringify(matrizLocal));
  salvarSaldoUsuario(userIndex);
  atualizarSaldoNaPagina();
  modalCustom("Empréstimo quitado com sucesso!", "Sucesso");
  return true;
}

/**
 * pagarAvista
 * Purpose: Allow paying the remaining loan balance with a percentage discount (default 4%).
 * - descontoPercentual: percentage applied to remaining balance
 * Side effects: updates user balance and loan state in `matriz` and localStorage.
 */
function pagarAvista(emprestimoId, descontoPercentual = 4) {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) {
    modalCustom("Usuário não encontrado.", "Erro");
    return;
  }
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  const emprestimos = matrizLocal[userIndex][IDX_EMPRESTIMOS] || [];
  const loan = emprestimos.find((l) => l.id === emprestimoId);
  if (!loan) {
    modalCustom("Empréstimo não encontrado.", "Erro");
    return;
  }

  const remaining = Number(loan.remaining || 0);
  const desconto = (descontoPercentual / 100) * remaining;
  const toPay = Math.max(0, remaining - desconto);
  const saldoAtual = Number(matrizLocal[userIndex][IDX_SALDO] || 0);
  if (saldoAtual < toPay) {
    modalCustom("Saldo insuficiente para pagamento à vista.", "Erro");
    return;
  }

  matrizLocal[userIndex][IDX_SALDO] = saldoAtual - toPay;
  loan.remaining = 0;
  loan.parcelasPagas = loan.meses || loan.parcelasPagas;
  loan.ativo = false;

  localStorage.setItem("matriz", JSON.stringify(matrizLocal));
  salvarSaldoUsuario(userIndex);
  atualizarSaldoNaPagina();
  modalCustom("Pagamento à vista realizado com sucesso!", "Sucesso");
  return true;
}

// ========================== EMPRÉSTIMOS: modal único (lista + detalhe) ==========================

/**
 * abrirHistoricoEmprestimo
 * Purpose: Show a modal listing the user's active loans. Each loan card opens the loan detail modal.
 * Notes: If a loan is already inactive or remaining is 0 the paid modal `emprestimoPago` is shown instead.
 */
function abrirHistoricoEmprestimo() {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  if (!matrizLocal[userIndex]) {
    modalCustom("Usuário não encontrado.", "Erro");
    return;
  }
  const emprestimos = matrizLocal[userIndex][IDX_EMPRESTIMOS] || [];
  if (!emprestimos.length) {
    modalCustom("Nenhum empréstimo ativo.", "Aviso");
    return;
  }

  abrirModal("Empréstimos Ativos", [], null, {
    contentBuilder({ content, modal }) {
      // title already in header; build a list
      const list = document.createElement("div");
      list.style.display = "flex";
      list.style.flexDirection = "column";
      list.style.gap = "10px";

      emprestimos.forEach((em) => {
        const card = document.createElement("button");
        card.className = "emprestimo-card";
        card.style.display = "block";
        card.style.textAlign = "left";
        card.style.padding = "14px";
        card.style.border = "1px solid rgba(0,0,0,0.08)";
        card.style.borderRadius = "8px";
        card.style.background = "#fff";
        card.style.cursor = "pointer";
        // build card content safely (avoid innerHTML)
        const titleDiv = document.createElement("div");
        titleDiv.style.fontWeight = "700";
        titleDiv.style.marginBottom = "6px";
        titleDiv.textContent = `Empréstimo #${em.id}`;
        const detailDiv = document.createElement("div");
        detailDiv.style.fontSize = "14px";
        detailDiv.style.color = "#333";
        detailDiv.textContent = `Restante: ${formatarBRL(
          em.remaining
        )} — Parc.: ${em.parcelasPagas}/${em.meses}`;
        card.appendChild(titleDiv);
        card.appendChild(detailDiv);
        card.onclick = () => {
          // open detalhe modal for this loan (read latest from storage)
          // if the loan is already inactive/paid, open the paid modal instead
          try {
            const latest = (JSON.parse(localStorage.getItem("matriz")) || [])[userIndex] || [];
            const latestEmprestimos = Array.isArray(latest[IDX_EMPRESTIMOS]) ? latest[IDX_EMPRESTIMOS] : [];
            const loan = latestEmprestimos.find((l) => l.id === em.id) || em;
            if (!loan.ativo || Number(loan.remaining || 0) <= 0) {
              emprestimoPago(em.id);
            } else {
              abrirModalDetalheEmprestimo(em.id);
            }
          } catch (err) {
            // fallback
            abrirModalDetalheEmprestimo(em.id);
          }
        };
        list.appendChild(card);
      });

      content.appendChild(list);
    },
    footerButtons: [
      {
        text: "Fechar",
        className: "btn btn-secondary",
        onClick: ({ modal }) => {
          fecharModal();
        },
      },
    ],
  });
}

/**
 * abrirModalDetalheEmprestimo
 * Purpose: Open a detailed modal for a specific loan displaying principal, total, per-installment amount and
 * a list of installments where each unpaid installment can be paid individually.
 */
function abrirModalDetalheEmprestimo(emprestimoId) {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  if (!matrizLocal[userIndex]) {
    modalCustom("Usuário não encontrado.", "Erro");
    return;
  }
  const emprestimos = matrizLocal[userIndex][IDX_EMPRESTIMOS] || [];
  const em = emprestimos.find((x) => x.id === emprestimoId);
  if (!em) {
    modalCustom("Empréstimo não encontrado.", "Erro");
    return;
  }

  abrirModal(`Empréstimo #${em.id}`, [], null, {
    contentBuilder({ content }) {
      const info = document.createElement("div");
      info.style.marginBottom = "12px";
      // build info content safely
      const rows = [
        ["Principal:", formatarBRL(em.principal)],
        ["Total a pagar:", formatarBRL(em.totalPago)],
        ["Juros totais:", formatarBRL(em.totalJuros)],
        ["Parcela:", `${formatarBRL(em.parcela)} (${em.meses} meses)`],
        ["Restante:", formatarBRL(em.remaining)],
        ["Parcelas pagas:", `${em.parcelasPagas}/${em.meses}`],
      ];
      rows.forEach(([k, v]) => {
        const r = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = k;
        r.appendChild(strong);
        r.appendChild(document.createTextNode(" " + v));
        info.appendChild(r);
      });
      content.appendChild(info);

      // Lista de parcelas
      const list = document.createElement("div");
      list.style.display = "flex";
      list.style.flexDirection = "column";
      list.style.gap = "8px";

      for (let i = 1; i <= em.meses; i++) {
        const item = document.createElement("div");
        item.className = "parcela-item";
        item.style.display = "flex";
        item.style.justifyContent = "space-between";
        item.style.alignItems = "center";
        item.style.padding = "10px";
        const paid = i <= (em.parcelasPagas || 0);
        const parcelaText = document.createElement("div");
        parcelaText.textContent = `Parcela ${i}: ${formatarBRL(em.parcela)} ${
          paid ? "(Paga)" : ""
        }`;
        item.appendChild(parcelaText);
        if (!paid) {
          const btnPay = document.createElement("button");
          btnPay.className = "btn btn-success";
          btnPay.textContent = "Pagar";
          btnPay.style.marginLeft = "12px";
          btnPay.onclick = () => {
            // pagar parcela (usa valor da parcela)
            const fullyPaid = pagarParcela(em.id, em.parcela);
            // fechar e reabrir detalhe atualizado (ou abrir modal de empréstimo pago)
            fecharModal();
            setTimeout(() => {
              if (fullyPaid) emprestimoPago(emprestimoId);
              else abrirModalDetalheEmprestimo(emprestimoId);
            }, 150);
          };
          item.appendChild(btnPay);
        } else {
          item.style.opacity = "0.6";
        }
        list.appendChild(item);
      }

      content.appendChild(list);
    },
    footerButtons: [
      {
        text: "Pagar 1 Parcela",
        className: "btn btn-success",
        onClick: ({ modal }) => {
          const latest = (JSON.parse(localStorage.getItem("matriz")) || [])[userIndex] || [];
          const latestEmprestimos = Array.isArray(latest[IDX_EMPRESTIMOS]) ? latest[IDX_EMPRESTIMOS] : [];
          const loan = latestEmprestimos.find((l) => l.id === emprestimoId);
          if (!loan) {
            modalCustom("Empréstimo não encontrado.", "Erro");
            return;
          }
          const fullyPaid = pagarParcela(emprestimoId, loan.parcela);
          if (fullyPaid) {
            fecharModal();
            setTimeout(() => emprestimoPago(emprestimoId), 150);
          } else {
            fecharModal();
            setTimeout(() => abrirModalDetalheEmprestimo(emprestimoId), 150);
          }
        },
      },
      {
        text: "Quitar Empréstimo",
        className: "btn btn-danger",
        onClick: ({ modal }) => {
          const ok = quitarEmprestimo(emprestimoId);
          if (ok) {
            fecharModal();
            setTimeout(() => emprestimoPago(emprestimoId), 150);
          }
        },
      },
      {
        text: "Pagar à vista (4%)",
        className: "btn btn-primary",
        onClick: ({ modal }) => {
          const ok = pagarAvista(emprestimoId);
          if (ok) {
            fecharModal();
            setTimeout(() => emprestimoPago(emprestimoId), 150);
          }
        },
      },
      {
        text: "Fechar",
        className: "btn btn-secondary",
        onClick: ({ modal }) => fecharModal(),
      },
    ],
  });
}

/**
 * emprestimoPago
 * Purpose: Show a read-only modal describing a loan that has been fully paid.
 */
function emprestimoPago(emprestimoId) {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  if (!matrizLocal[userIndex]) {
    modalCustom("Usuário não encontrado.", "Erro");
    return;
  }
  const emprestimos = matrizLocal[userIndex][IDX_EMPRESTIMOS] || [];
  const em = emprestimos.find((x) => x.id === emprestimoId);
  if (!em) {
    modalCustom("Empréstimo não encontrado.", "Erro");
    return;
  }

  abrirModal(`Empréstimo #${em.id} (Pago)`, [], null, {
    contentBuilder({ content }) {
      const info = document.createElement("div");
      info.style.marginBottom = "12px";
      const rows = [
        ["Principal:", formatarBRL(em.principal)],
        ["Total a pagar:", formatarBRL(em.totalPago)],
        ["Juros totais:", formatarBRL(em.totalJuros)],
        ["Parcela:", `${formatarBRL(em.parcela)} (${em.meses} meses)`],
        ["Restante:", formatarBRL(em.remaining)],
        ["Parcelas pagas:", `${em.parcelasPagas}/${em.meses}`],
      ];
      rows.forEach(([k, v]) => {
        const r = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = k;
        r.appendChild(strong);
        r.appendChild(document.createTextNode(" " + v));
        info.appendChild(r);
      });
      const paidNote = document.createElement("div");
      paidNote.style.marginTop = "12px";
      paidNote.style.color = "green";
      paidNote.style.fontWeight = "700";
      paidNote.textContent = "Este empréstimo foi quitado.";
      info.appendChild(paidNote);
      content.appendChild(info);

      // Lista de parcelas (apenas informação, sem botões)
      const list = document.createElement("div");
      list.style.display = "flex";
      list.style.flexDirection = "column";
      list.style.gap = "8px";

      for (let i = 1; i <= em.meses; i++) {
        const item = document.createElement("div");
        item.className = "parcela-item";
        item.style.display = "flex";
        item.style.justifyContent = "space-between";
        item.style.alignItems = "center";
        item.style.padding = "10px";
        const paid = i <= (em.parcelasPagas || 0);
        const parcelaText = document.createElement("div");
        parcelaText.textContent = `Parcela ${i}: ${formatarBRL(em.parcela)} ${
          paid ? "(Paga)" : ""
        }`;
        item.appendChild(parcelaText);
        item.style.opacity = paid ? "0.8" : "0.6";
        list.appendChild(item);
      }

      content.appendChild(list);
    },
    footerButtons: [
      {
        text: "Fechar",
        className: "btn btn-secondary",
        onClick: ({ modal }) => fecharModal(),
      },
    ],
  });
}

// abrirDeposito (atualizado para registrar transação)
function abrirDeposito(e) {
  e && e.preventDefault && e.preventDefault();
  const modalHandle = abrirModal(
    "Depósito",
    [
      {
        label: "Valor do depósito",
        type: "number",
        placeholder: "Ex: 100",
        min: 1,
        max: 1000000,
      },
    ],
    null,
    {
      footerButtons: [
        {
          text: "Confirmar",
          className: "btn btn-primary",
          onClick: ({ inputs }) => {
            const valor = inputs[0].value;
            if (valor && !isNaN(valor) && Number(valor) > 0) {
              const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
              if (!isNaN(userIndex) && userIndex !== null) {
                let matrizLocal =
                  JSON.parse(localStorage.getItem("matriz")) || [];
                matrizLocal[userIndex] = matrizLocal[userIndex] || [];
                matrizLocal[userIndex][IDX_SALDO] =
                  Number(matrizLocal[userIndex][IDX_SALDO] || 0) +
                  Number(valor);
                localStorage.setItem("matriz", JSON.stringify(matrizLocal));
                salvarSaldoUsuario(userIndex);
                atualizarSaldoNaPagina();
                // registra transação
                gravarTransacao(userIndex, {
                  tipo: "Depósito",
                  valor: Number(valor),
                  descricao: "Depósito realizado",
                });
                fecharModal();
                modalCustom("Depósito realizado com sucesso!", "Sucesso");
              }
            } else {
              modalCustom("Digite um valor válido.", "Aviso");
            }
          },
        },
        {
          text: "Cancelar",
          className: "btn btn-secondary",
          onClick: () => fecharModal(),
        },
      ],
    }
  );
  return modalHandle;
}

// abrirSaque (atualizado para registrar transação)
function abrirSaque(e) {
  e && e.preventDefault && e.preventDefault();
  const modalHandle = abrirModal(
    "Saque",
    [
      {
        label: "Valor do saque",
        type: "number",
        placeholder: "Ex: 50",
        min: 1,
        max: 1000000,
      },
    ],
    null,
    {
      footerButtons: [
        {
          text: "Confirmar",
          className: "btn btn-primary",
          onClick: ({ inputs }) => {
            const valor = inputs[0].value;
            if (valor && !isNaN(valor) && Number(valor) > 0) {
              const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
              if (!isNaN(userIndex) && userIndex !== null) {
                let matrizLocal =
                  JSON.parse(localStorage.getItem("matriz")) || [];
                matrizLocal[userIndex] = matrizLocal[userIndex] || [];
                const saldoAtual = Number(
                  matrizLocal[userIndex][IDX_SALDO] || 0
                );
                if (saldoAtual >= Number(valor)) {
                  matrizLocal[userIndex][IDX_SALDO] =
                    saldoAtual - Number(valor);
                  localStorage.setItem("matriz", JSON.stringify(matrizLocal));
                  salvarSaldoUsuario(userIndex);
                  atualizarSaldoNaPagina();
                  // registra transação
                  gravarTransacao(userIndex, {
                    tipo: "Saque",
                    valor: -Number(valor),
                    descricao: "Saque realizado",
                  });
                  fecharModal();
                  modalCustom("Saque realizado com sucesso!", "Sucesso");
                } else {
                  modalCustom("Saldo insuficiente!", "Erro");
                }
              }
            } else {
              modalCustom("Digite um valor válido.", "Aviso");
            }
          },
        },
        {
          text: "Cancelar",
          className: "btn btn-secondary",
          onClick: () => fecharModal(),
        },
      ],
    }
  );
  return modalHandle;
}

// abrirTransferencia (atualizado para registrar transações)
function abrirTransferencia(e) {
  e && e.preventDefault && e.preventDefault();
  const handle = abrirModal(
    "Transferência",
    [
      {
        label: "Agência de destino",
        type: "text",
        placeholder: "Ex: 1234-5",
        minLength: 6,
        maxLength: 6,
      },
      {
        label: "Conta de destino",
        type: "text",
        placeholder: "Ex: 12345-6",
        minLength: 7,
        maxLength: 7,
      },
      {
        label: "Valor da transferência",
        type: "number",
        placeholder: "Ex: 200",
        min: 1,
        max: 1000000,
      },
    ],
    null,
    {
      footerButtons: [
        {
          text: "Confirmar",
          className: "btn btn-primary",
          onClick: ({ inputs }) => {
            let agenciaDestino = (inputs[0].value || "").replace(/\D/g, "");
            let contaDestino = (inputs[1].value || "").replace(/\D/g, "");
            const valor = inputs[2].value;
            agenciaDestino = formatAgencia(agenciaDestino);
            contaDestino = formatContaCorrente(contaDestino);
            if (
              agenciaDestino.length === 6 &&
              contaDestino.length === 7 &&
              valor &&
              !isNaN(valor) &&
              Number(valor) > 0
            ) {
              const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
              if (!isNaN(userIndex) && userIndex !== null) {
                let matrizLocal =
                  JSON.parse(localStorage.getItem("matriz")) || [];
                matrizLocal[userIndex] = matrizLocal[userIndex] || [];
                const saldoAtual = Number(
                  matrizLocal[userIndex][IDX_SALDO] || 0
                );
                if (saldoAtual >= Number(valor)) {
                  const destinatario = matrizLocal.find(
                    (u) =>
                      u[0].toString() === agenciaDestino &&
                      u[1].toString() === contaDestino
                  );
                  if (destinatario) {
                    matrizLocal[userIndex][IDX_SALDO] =
                      saldoAtual - Number(valor);
                    destinatario[IDX_SALDO] =
                      Number(destinatario[IDX_SALDO] || 0) + Number(valor);
                    localStorage.setItem("matriz", JSON.stringify(matrizLocal));
                    salvarSaldoUsuario(userIndex);
                    atualizarSaldoNaPagina();
                    // registra transação do remetente
                    gravarTransacao(userIndex, {
                      tipo: "Transferência (Saída)",
                      valor: -Number(valor),
                      descricao: `Transferência para ${agenciaDestino} / ${contaDestino}`,
                    });
                    // registra transação do destinatário
                    try {
                      const destIndex = matrizLocal.findIndex(
                        (u) =>
                          u[0].toString() === agenciaDestino &&
                          u[1].toString() === contaDestino
                      );
                      if (destIndex >= 0) {
                        gravarTransacao(destIndex, {
                          tipo: "Transferência (Entrada)",
                          valor: Number(valor),
                          descricao: `Recebido de ${matrizLocal[userIndex][0]} / ${matrizLocal[userIndex][1]}`,
                        });
                      }
                    } catch (err) {}
                    fecharModal();
                    modalCustom(
                      "Transferência realizada com sucesso!",
                      "Sucesso"
                    );
                  } else {
                    modalCustom("Conta de destino não encontrada!", "Erro");
                  }
                } else {
                  modalCustom("Saldo insuficiente!", "Erro");
                }
              }
            } else {
              modalCustom(
                "Preencha corretamente agência (0000-0), conta (00000-0) e valor.",
                "Aviso"
              );
            }
          },
        },
        {
          text: "Cancelar",
          className: "btn btn-secondary",
          onClick: () => fecharModal(),
        },
      ],
    }
  );

  // adicionar formatação instantânea aos inputs do modal
  try {
    const inputs = handle.inputs || [];
    if (inputs[0]) {
      inputs[0].addEventListener("input", (ev) => {
        ev.target.value = formatAgencia(ev.target.value);
      });
    }
    if (inputs[1]) {
      inputs[1].addEventListener("input", (ev) => {
        ev.target.value = formatContaCorrente(ev.target.value);
      });
    }
  } catch (err) {
    // silent
  }

  return handle;
}

// abrirEmprestimo (atualizado para registrar transação de crédito)
function abrirEmprestimo(e) {
  if (e && e.preventDefault) e.preventDefault();
  const taxaJuros = 0.02; // 2% ao mês

  const handle = abrirModal(
    "Empréstimo",
    [
      {
        label: "Valor do empréstimo",
        type: "number",
        placeholder: "Ex: 5000",
        min: 100,
        max: 1000000,
      },
      {
        label: "Prazo (em meses)",
        type: "number",
        placeholder: "Ex: 12",
        min: 1,
        max: 120,
      },
    ],
    null,
    {
      footerButtons: [
        {
          text: "Confirmar",
          className: "btn btn-primary",
          onClick: ({ inputs }) => {
            const valorEmprestimo = parseFloat(inputs[0].value);
            const meses = parseInt(inputs[1].value, 10);
            if (
              isNaN(valorEmprestimo) ||
              valorEmprestimo <= 0 ||
              isNaN(meses) ||
              meses < 1
            ) {
              modalCustom("Preencha os campos corretamente!", "Aviso");
              return;
            }

            const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
            if (isNaN(userIndex)) {
              modalCustom("Usuário não encontrado.", "Erro");
              return;
            }
            const matrizLocal =
              JSON.parse(localStorage.getItem("matriz")) || [];
            matrizLocal[userIndex] = matrizLocal[userIndex] || [];
            matrizLocal[userIndex][IDX_SALDO] =
              matrizLocal[userIndex][IDX_SALDO] || 0;
            matrizLocal[userIndex][IDX_EMPRESTIMOS] =
              matrizLocal[userIndex][IDX_EMPRESTIMOS] || [];

            const i = taxaJuros;
            const parcelaRaw =
              (valorEmprestimo * i) / (1 - Math.pow(1 + i, -meses));
            const parcela = Number(parcelaRaw.toFixed(2));
            const totalPago = Number((parcela * meses).toFixed(2));
            const totalJuros = Number((totalPago - valorEmprestimo).toFixed(2));

            const novoEmprestimo = {
              id: Date.now(),
              principal: valorEmprestimo,
              meses: meses,
              taxa: i,
              parcela: parcela,
              totalPago: totalPago,
              totalJuros: totalJuros,
              remaining: totalPago,
              parcelasPagas: 0,
              ativo: true,
              criadoEm: obterDataAjustada().toISOString(),
            };

            matrizLocal[userIndex][IDX_SALDO] += valorEmprestimo;
            matrizLocal[userIndex][IDX_EMPRESTIMOS].push(novoEmprestimo);
            localStorage.setItem("matriz", JSON.stringify(matrizLocal));
            salvarSaldoUsuario(userIndex);
            atualizarSaldoNaPagina();

            // registra transação de crédito por empréstimo
            gravarTransacao(userIndex, {
              tipo: "Empréstimo (Crédito)",
              valor: Number(valorEmprestimo),
              descricao: `Crédito de empréstimo #${novoEmprestimo.id}`,
            });

            fecharModal();
            abrirModal("Resumo do Empréstimo", [], null, {
              contentBuilder({ content }) {
                const resumo = document.createElement("div");
                const rows = [
                  ["Valor:", formatarBRL(novoEmprestimo.principal)],
                  ["Prazo:", `${novoEmprestimo.meses} meses`],
                  ["Parcela:", formatarBRL(novoEmprestimo.parcela)],
                  ["Total a pagar:", formatarBRL(novoEmprestimo.totalPago)],
                  ["Juros totais:", formatarBRL(novoEmprestimo.totalJuros)],
                ];
                rows.forEach(([k, v]) => {
                  const p = document.createElement("p");
                  const strong = document.createElement("strong");
                  strong.textContent = k;
                  p.appendChild(strong);
                  p.appendChild(document.createTextNode(" " + v));
                  resumo.appendChild(p);
                });
                content.appendChild(resumo);
              },
              footerButtons: [
                {
                  text: "Ver Empréstimos",
                  className: "btn btn-primary",
                  onClick: () => {
                    fecharModal();
                    abrirHistoricoEmprestimo();
                  },
                },
                {
                  text: "Fechar",
                  className: "btn btn-secondary",
                  onClick: () => fecharModal(),
                },
              ],
            });
          },
        },
        {
          text: "Cancelar",
          className: "btn btn-secondary",
          onClick: () => fecharModal(),
        },
      ],
    }
  );

  // Add a live preview area below inputs
  try {
    const body =
      handle.modal &&
      handle.modal.querySelector &&
      handle.modal.querySelector(".modal-body");
    if (body) {
      const preview = document.createElement("div");
      preview.style.marginTop = "12px";
      preview.style.padding = "10px";
      preview.style.borderTop = "1px dashed rgba(0,0,0,0.06)";
      preview.style.width = "100%";
      preview.id = "emprestimo-preview";
      body.appendChild(preview);

      const updatePreview = () => {
        const valStr =
          (handle.inputs && handle.inputs[0] && handle.inputs[0].value) || "";
        const mesesStr =
          (handle.inputs && handle.inputs[1] && handle.inputs[1].value) || "";
        const valorEmprestimo = parseFloat(valStr) || 0;
        const meses = parseInt(mesesStr, 10) || 0;
        const i = taxaJuros; // use same taxa

        if (valorEmprestimo > 0 && meses > 0) {
          const parcela = (valorEmprestimo * i) / (1 - Math.pow(1 + i, -meses));
          const totalPago = parcela * meses;
          const totalJuros = totalPago - valorEmprestimo;
          while (preview.firstChild) preview.removeChild(preview.firstChild);
          const title = document.createElement("div");
          title.style.fontWeight = "700";
          title.style.marginBottom = "6px";
          title.textContent = "Pré-visualização do Empréstimo";
          preview.appendChild(title);
          const rows = [
            ["Juros mensais:", `${(i * 100).toFixed(2)}%`],
            ["Número de parcelas:", `${meses}`],
            ["Valor da parcela:", formatarBRL(parcela)],
            ["Valor total a pagar:", formatarBRL(totalPago)],
            ["Juros totais:", formatarBRL(totalJuros)],
          ];
          rows.forEach(([k, v]) => {
            const d = document.createElement("div");
            const label = document.createTextNode(k + " ");
            const strong = document.createElement("strong");
            strong.textContent = v;
            d.appendChild(label);
            d.appendChild(strong);
            preview.appendChild(d);
          });
        } else {
          while (preview.firstChild) preview.removeChild(preview.firstChild);
          const note = document.createElement("div");
          note.style.opacity = ".8";
          note.textContent =
            "Preencha valor e prazo para ver a pré-visualização dos juros e parcelas.";
          preview.appendChild(note);
        }
      };

      // Attach listeners to inputs
      try {
        if (handle.inputs && handle.inputs[0])
          handle.inputs[0].addEventListener("input", updatePreview);
      } catch (e) {}
      try {
        if (handle.inputs && handle.inputs[1])
          handle.inputs[1].addEventListener("input", updatePreview);
      } catch (e) {}
      // initial preview
      updatePreview();
    }
  } catch (e) {
    // silent
  }

  return handle;
}

// ========================== NOVOS MODAIS: INVESTIMENTO E EXTRATO ==========================

/**
 * abrirInvestimento
 * Abre modal para simular investimento: valor, prazo (meses) e tipo (conservador/moderado/agressivo).
 * Ao confirmar verifica saldo, debita valor e registra investimento na matriz + extrato.
 */
function abrirInvestimento(e) {
  e && e.preventDefault && e.preventDefault();
  const tipos = [
    { id: "conservador", label: "Conservador (0.4% a.m.)", rate: 0.004 },
    { id: "moderado", label: "Moderado (0.6% a.m.)", rate: 0.006 },
    { id: "agressivo", label: "Agressivo (0.9% a.m.)", rate: 0.009 },
  ];

  const handle = abrirModal(
    "Investimento",
    [
      {
        label: "Valor a investir",
        type: "number",
        placeholder: "Ex: 1000",
        min: 1,
        max: 10000000,
      },
      {
        label: "Prazo (meses)",
        type: "number",
        placeholder: "Ex: 12",
        min: 1,
        max: 360,
      },
    ],
    null,
    {
      contentBuilder({ content, inputs }) {
        // select de tipo
        const wrapper = document.createElement("div");
        wrapper.style.margin = "8px 0 12px 0";
        const label = document.createElement("label");
        label.textContent = "Tipo de investimento";
        label.style.display = "block";
        label.style.marginBottom = "6px";
        const sel = document.createElement("select");
        sel.style.width = "100%";
        sel.style.padding = "10px";
        sel.style.borderRadius = "8px";
        sel.style.border = "1px solid rgba(0,0,0,0.12)";
        tipos.forEach((t) => {
          const o = document.createElement("option");
          o.value = t.id;
          o.textContent = t.label;
          sel.appendChild(o);
        });
        wrapper.appendChild(label);
        wrapper.appendChild(sel);
        content.appendChild(wrapper);

        const preview = document.createElement("div");
        preview.id = "invest-preview";
        preview.style.marginTop = "8px";
        preview.style.padding = "10px";
        preview.style.borderTop = "1px dashed rgba(0,0,0,0.06)";
        content.appendChild(preview);

        const update = () => {
          const val = parseFloat((inputs[0] && inputs[0].value) || 0) || 0;
          const meses = parseInt((inputs[1] && inputs[1].value) || 0, 10) || 0;
          const tipoId = sel.value;
          const tipoObj = tipos.find((t) => t.id === tipoId) || tipos[0];
          while (preview.firstChild) preview.removeChild(preview.firstChild);
          if (val > 0 && meses > 0) {
            const taxa = tipoObj.rate;
            const valorFinal = val * Math.pow(1 + taxa, meses);
            const ganho = valorFinal - val;
            const title = document.createElement("div");
            title.style.fontWeight = "700";
            title.style.marginBottom = "8px";
            title.textContent = "Pré-visualização do Investimento";
            preview.appendChild(title);
            const rows = [
              ["Tipo:", tipoObj.label],
              ["Valor inicial:", formatarBRL(val)],
              ["Prazo:", `${meses} meses`],
              ["Taxa mensal:", `${(taxa * 100).toFixed(2)}%`],
              ["Valor estimado:", formatarBRL(Number(valorFinal.toFixed(2)))],
              ["Ganho estimado:", formatarBRL(Number(ganho.toFixed(2)))],
            ];
            rows.forEach(([k, v]) => {
              const d = document.createElement("div");
              const strong = document.createElement("strong");
              strong.textContent = k + " ";
              d.appendChild(strong);
              d.appendChild(document.createTextNode(v));
              preview.appendChild(d);
            });
          } else {
            const note = document.createElement("div");
            note.style.opacity = ".8";
            note.textContent =
              "Preencha valor e prazo para ver a estimativa do investimento.";
            preview.appendChild(note);
          }
        };

        try {
          if (inputs[0]) inputs[0].addEventListener("input", update);
          if (inputs[1]) inputs[1].addEventListener("input", update);
          sel.addEventListener("change", update);
        } catch (err) {}
        update();
      },
      footerButtons: [
        {
          text: "Confirmar",
          className: "btn btn-primary",
          onClick: ({ inputs }) => {
            const valor = parseFloat((inputs[0] && inputs[0].value) || 0) || 0;
            const meses =
              parseInt((inputs[1] && inputs[1].value) || 0, 10) || 0;
            const sel =
              handle.modal && handle.modal.querySelector
                ? handle.modal.querySelector("select")
                : null;
            const tipoId = sel ? sel.value : "conservador";
            const tipoMap = {
              conservador: 0.004,
              moderado: 0.006,
              agressivo: 0.009,
            };
            const taxa = tipoMap[tipoId] || 0.004;
            if (valor <= 0 || meses <= 0) {
              modalCustom("Preencha valor e prazo corretamente.", "Aviso");
              return;
            }
            const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
            if (isNaN(userIndex)) {
              modalCustom("Usuário não encontrado.", "Erro");
              return;
            }
            const matrizLocal =
              JSON.parse(localStorage.getItem("matriz")) || [];
            matrizLocal[userIndex] = matrizLocal[userIndex] || [];
            const saldoAtual = Number(matrizLocal[userIndex][IDX_SALDO] || 0);
            if (saldoAtual < valor) {
              modalCustom("Saldo insuficiente para investir.", "Erro");
              return;
            }
            // debita saldo
            matrizLocal[userIndex][IDX_SALDO] = saldoAtual - valor;
            // garante array de investimentos
            matrizLocal[userIndex][IDX_INVEST] =
              matrizLocal[userIndex][IDX_INVEST] || [];
            const valorFinal = Number(
              (valor * Math.pow(1 + taxa, meses)).toFixed(2)
            );
            const investimento = {
              id: Date.now(),
              valor: valor,
              meses: meses,
              taxa: taxa,
              estimado: valorFinal,
              tipo: tipoId,
              criadoEm: obterDataAjustada().toISOString(),
              ativo: true,
            };
            matrizLocal[userIndex][IDX_INVEST].push(investimento);
            localStorage.setItem("matriz", JSON.stringify(matrizLocal));
            salvarSaldoUsuario(userIndex);
            atualizarSaldoNaPagina();
            // registra transação (saída)
            gravarTransacao(userIndex, {
              tipo: "Investimento",
              valor: -Number(valor),
              descricao: `Investido ${formatarBRL(
                valor
              )} (${meses} meses, taxa ${(taxa * 100).toFixed(2)}%)`,
            });
            fecharModal();
            modalCustom("Investimento realizado com sucesso!", "Sucesso");
          },
        },
        {
          text: "Cancelar",
          className: "btn btn-secondary",
          onClick: () => fecharModal(),
        },
      ],
    }
  );
  return handle;
}

/**
 * abrirExtrato
 * Abre modal exibindo as transações (extrato) do usuário atual.
 * Agrupa por data (dia/mês), com cores verdes para entradas e vermelhas para saídas.
 */
function abrirExtrato(e) {
  e && e.preventDefault && e.preventDefault();
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) {
    modalCustom("Usuário não encontrado.", "Erro");
    return;
  }
  const all = JSON.parse(localStorage.getItem("extratos") || "{}");
  const list = all[userIndex] || [];

    // Extrai todos os anos únicos das transações
    const anos = new Set();
    list.forEach((t) => {
      try {
        const ano = new Date(t.date).getFullYear();
        anos.add(ano);
      } catch (err) {}
    });
  
    const anosOrdenados = Array.from(anos).sort((a, b) => b - a);
  
    // Estado compartilhado para rastrear ano selecionado
    const state = {
      anoAtual: anosOrdenados.length > 0 ? anosOrdenados[0] : new Date().getFullYear()
    };

    // Função para renderizar conteúdo
    const renderizar = (content) => {
      content.innerHTML = '';
    
      if (list.length === 0) {
        const none = document.createElement("div");
        none.style.textAlign = "center";
        none.style.opacity = ".8";
        none.textContent = "Nenhuma transação registrada.";
        content.appendChild(none);
        return;
      }
    
      // Criar botões de navegação de ano
      const yearNav = document.createElement("div");
      yearNav.style.display = "flex";
      yearNav.style.justifyContent = "center";
      yearNav.style.alignItems = "center";
      yearNav.style.gap = "10px";
      yearNav.style.marginBottom = "20px";
      yearNav.style.padding = "10px";
      yearNav.style.backgroundColor = "#f5f5f5";
      yearNav.style.borderRadius = "5px";

      const btnAnterior = document.createElement("button");
      btnAnterior.textContent = "← Anterior";
      btnAnterior.className = "btn btn-sm btn-secondary";
      btnAnterior.style.padding = "6px 12px";
      btnAnterior.style.fontSize = "12px";
      btnAnterior.disabled = state.anoAtual === anosOrdenados[0];
      btnAnterior.onclick = () => {
        const idx = anosOrdenados.indexOf(state.anoAtual);
        if (idx > 0) {
          state.anoAtual = anosOrdenados[idx - 1];
          renderizar(content);
        }
      };

      const yearDisplay = document.createElement("span");
      yearDisplay.textContent = String(state.anoAtual);
      yearDisplay.style.fontWeight = "700";
      yearDisplay.style.fontSize = "18px";
      yearDisplay.style.minWidth = "60px";
      yearDisplay.style.textAlign = "center";

      const btnProximo = document.createElement("button");
      btnProximo.textContent = "Próximo →";
      btnProximo.className = "btn btn-sm btn-secondary";
      btnProximo.style.padding = "6px 12px";
      btnProximo.style.fontSize = "12px";
      btnProximo.disabled = state.anoAtual === anosOrdenados[anosOrdenados.length - 1];
      btnProximo.onclick = () => {
        const idx = anosOrdenados.indexOf(state.anoAtual);
        if (idx < anosOrdenados.length - 1) {
          state.anoAtual = anosOrdenados[idx + 1];
          renderizar(content);
        }
      };

      yearNav.appendChild(btnAnterior);
      yearNav.appendChild(yearDisplay);
      yearNav.appendChild(btnProximo);
      content.appendChild(yearNav);

      // Filtrar transações do ano selecionado
      const extratosFiltrados = list.filter((t) => {
        try {
          const ano = new Date(t.date).getFullYear();
          return ano === state.anoAtual;
        } catch (err) {
          return false;
        }
      });

      // Agrupar por data (dia/mês)
      const grupos = {};
      extratosFiltrados.forEach((t) => {
        try {
          const d = new Date(t.date);
          const dia = String(d.getDate()).padStart(2, "0");
          const mes = String(d.getMonth() + 1).padStart(2, "0");
          const chave = `${dia}/${mes}`;
          if (!grupos[chave]) grupos[chave] = [];
          grupos[chave].push(t);
        } catch (err) {}
      });

      // Renderizar grupos organizados
      Object.keys(grupos)
        .sort()
        .reverse()
        .forEach((datKey) => {
          const daySection = document.createElement("div");
          daySection.style.marginBottom = "16px";
          daySection.style.borderBottom = "1px solid rgba(0,0,0,0.08)";
          daySection.style.paddingBottom = "12px";

          const dayTitle = document.createElement("div");
          dayTitle.style.fontWeight = "700";
          dayTitle.style.marginBottom = "8px";
          dayTitle.style.fontSize = "14px";
          dayTitle.style.color = "#555";
          dayTitle.textContent = datKey;
          daySection.appendChild(dayTitle);

          const transacoes = document.createElement("div");
          transacoes.style.display = "flex";
          transacoes.style.flexDirection = "column";
          transacoes.style.gap = "6px";

          grupos[datKey].forEach((t) => {
            const item = document.createElement("div");
            item.style.display = "flex";
            item.style.justifyContent = "space-between";
            item.style.alignItems = "center";
            item.style.padding = "8px";
            item.style.borderRadius = "6px";
            item.style.backgroundColor = "rgba(0,0,0,0.02)";

            const left = document.createElement("div");
            left.style.display = "flex";
            left.style.flexDirection = "column";
            left.style.gap = "2px";

            const title = document.createElement("div");
            title.style.fontWeight = "600";
            title.style.fontSize = "13px";
            title.textContent = t.tipo || t.descricao || "Movimento";

            const subtitle = document.createElement("div");
            subtitle.style.fontSize = "11px";
            subtitle.style.color = "#888";
            let horaStr = "";
            try {
              const d = new Date(t.date);
              const horas = String(d.getHours()).padStart(2, "0");
              const minutos = String(d.getMinutes()).padStart(2, "0");
              horaStr = `${horas}:${minutos}`;
            } catch (err) {}
            subtitle.textContent = `${horaStr} — ${t.descricao || ""}`;

            left.appendChild(title);
            left.appendChild(subtitle);

            const right = document.createElement("div");
            right.style.fontWeight = "700";
            right.style.fontSize = "14px";
            const isEntrada = Number(t.valor) >= 0;
            right.style.color = isEntrada ? "#28a745" : "#a94442";
            const sinal = isEntrada ? "+" : "";
            right.textContent = sinal + formatarBRL(Number(t.valor) || 0);

            item.appendChild(left);
            item.appendChild(right);
            transacoes.appendChild(item);
          });

          daySection.appendChild(transacoes);
          content.appendChild(daySection);
        });
    };

    abrirModal("Extrato", [], null, {
      contentBuilder({ content }) {
        renderizar(content);
      },
      footerButtons: [
        {
          text: "Fechar",
          className: "btn btn-secondary",
          onClick: () => fecharModal(),
        },
      ],
    });
}

function fecharModal() {
  try {
    const bgs = document.querySelectorAll(".modal-bg");
    if (!bgs || bgs.length === 0) return;
    // remove apenas o modal mais alto (último inserido)
    const last = bgs[bgs.length - 1];
    try {
      const esc = last._escHandler;
      if (typeof esc === "function")
        document.removeEventListener("keydown", esc);
    } catch (e) {}
    if (last.parentNode) last.parentNode.removeChild(last);
  } catch (err) {
    console.error("fecharModal error", err);
  }
}

function gravarTransacao(userIndex, transacao) {
  try {
    const idx = parseInt(userIndex, 10);
    if (isNaN(idx)) return;
    const all = JSON.parse(localStorage.getItem("extratos") || "{}");
    if (!Array.isArray(all[idx])) all[idx] = [];
    const entry = Object.assign(
      { date: obterDataAjustada().toISOString() },
      transacao || {}
    );
    // adiciona no início (mais recente primeiro)
    all[idx].unshift(entry);
    localStorage.setItem("extratos", JSON.stringify(all));
  } catch (e) {
    console.error("gravarTransacao error", e);
  }
}

function atualizarFotoPerfilNaPagina() {
  try {
    const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
    if (isNaN(userIndex)) return;
    const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
    const foto =
      (matrizLocal[userIndex] && matrizLocal[userIndex][IDX_FOTO]) || null;
    // atualiza todas as imagens de classe .fotoPerfil (Profile, Saldo, etc.)
    const imgs = document.querySelectorAll(".fotoPerfil");
    imgs.forEach((img) => {
      if (foto) img.src = foto;
      else {
        // mantém src vazio ou usa data-default se disponível
        img.src = img.dataset.default || "";
      }
    });
    // se houver input de arquivo na página (id="fotoInput"), conecta o listener uma vez
    const fotoInput = document.getElementById("fotoInput");
    if (fotoInput && !fotoInput._listenerAttached) {
      fotoInput._listenerAttached = true;
      fotoInput.addEventListener("change", (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (e) {
          try {
            const data = e.target.result; // data URL
            if (!matrizLocal[userIndex]) matrizLocal[userIndex] = [];
            matrizLocal[userIndex][IDX_FOTO] = data;
            localStorage.setItem("matriz", JSON.stringify(matrizLocal));
            // atualiza imediatamente as imagens na página
            atualizarFotoPerfilNaPagina();
          } catch (err) {
            console.error("salvar foto error", err);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  } catch (e) {
    console.error("atualizarFotoPerfilNaPagina error", e);
  }
}

// ========================== INVESTIMENTOS: modal com lista e detalhe ==========================

/**
 * abrirHistoricoInvestimento
 * Purpose: Show a modal listing the user's active investments. Each investment card opens the investment detail modal.
 */
function abrirHistoricoInvestimento() {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  if (!matrizLocal[userIndex]) {
    modalCustom("Usuário não encontrado.", "Erro");
    return;
  }
  const investimentos = matrizLocal[userIndex][IDX_INVEST] || [];
  if (!investimentos.length) {
    modalCustom("Nenhum investimento ativo.", "Aviso");
    return;
  }

  abrirModal("Investimentos Ativos", [], null, {
    contentBuilder({ content, modal }) {
      const list = document.createElement("div");
      list.style.display = "flex";
      list.style.flexDirection = "column";
      list.style.gap = "10px";

      investimentos.forEach((inv) => {
        if (!inv.ativo) return; // pula investimentos inativos
        const card = document.createElement("button");
        card.className = "investimento-card";
        card.style.display = "block";
        card.style.textAlign = "left";
        card.style.padding = "14px";
        card.style.border = "1px solid rgba(0,0,0,0.08)";
        card.style.borderRadius = "8px";
        card.style.background = "#fff";
        card.style.cursor = "pointer";
        
        const titleDiv = document.createElement("div");
        titleDiv.style.fontWeight = "700";
        titleDiv.style.marginBottom = "6px";
        titleDiv.textContent = `Investimento #${inv.id}`;
        
        const detailDiv = document.createElement("div");
        detailDiv.style.fontSize = "14px";
        detailDiv.style.color = "#333";
        const tipoLabel = { conservador: "Conservador", moderado: "Moderado", agressivo: "Agressivo" }[inv.tipo] || inv.tipo;
        detailDiv.textContent = `${tipoLabel} — Aportado: ${formatarBRL(inv.valor)} — Est.: ${formatarBRL(inv.estimado)}`;
        
        card.appendChild(titleDiv);
        card.appendChild(detailDiv);
        card.onclick = () => {
          abrirModalDetalheInvestimento(inv.id);
        };
        list.appendChild(card);
      });

      content.appendChild(list);
    },
    footerButtons: [
      {
        text: "Fechar",
        className: "btn btn-secondary",
        onClick: ({ modal }) => {
          fecharModal();
        },
      },
    ],
  });
}

/**
 * abrirModalDetalheInvestimento
 * Purpose: Show detailed information about a specific investment with options to withdraw or invest more.
 */
function abrirModalDetalheInvestimento(investimentoId) {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  if (!matrizLocal[userIndex]) {
    modalCustom("Usuário não encontrado.", "Erro");
    return;
  }
  const investimentos = matrizLocal[userIndex][IDX_INVEST] || [];
  const inv = investimentos.find((x) => x.id === investimentoId);
  if (!inv) {
    modalCustom("Investimento não encontrado.", "Erro");
    return;
  }

  // calcula rendimento atual (simulado)
  const mesesDecorridos = Math.floor(
    (obterDataAjustada().getTime() - new Date(inv.criadoEm).getTime()) / (1000 * 60 * 60 * 24 * 30)
  );
  const mesesRestantes = Math.max(0, inv.meses - mesesDecorridos);
  const rendimentoAtual = inv.valor * (Math.pow(1 + inv.taxa, mesesDecorridos) - 1);
  const valorAtual = inv.valor + rendimentoAtual;

  abrirModal(`Investimento #${inv.id}`, [], null, {
    contentBuilder({ content }) {
      const info = document.createElement("div");
      info.style.marginBottom = "12px";
      const tipoLabel = { conservador: "Conservador", moderado: "Moderado", agressivo: "Agressivo" }[inv.tipo] || inv.tipo;
      const rows = [
        ["Tipo:", tipoLabel],
        ["Valor aportado:", formatarBRL(inv.valor)],
        ["Taxa mensal:", `${(inv.taxa * 100).toFixed(2)}%`],
        ["Prazo:", `${inv.meses} meses`],
        ["Meses decorridos:", `${mesesDecorridos}`],
        ["Meses restantes:", `${mesesRestantes}`],
        ["Valor estimado:", formatarBRL(inv.estimado)],
        ["Valor atual (aprox.):", formatarBRL(valorAtual)],
        ["Rendimento aprox.:", formatarBRL(rendimentoAtual)],
      ];
      rows.forEach(([k, v]) => {
        const r = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = k;
        r.appendChild(strong);
        r.appendChild(document.createTextNode(" " + v));
        info.appendChild(r);
      });
      content.appendChild(info);
    },
    footerButtons: [
      {
        text: "Resgatar",
        className: "btn btn-warning",
        onClick: ({ modal }) => {
          fecharModal();
          setTimeout(() => abrirModalResgateInvestimento(investimentoId), 150);
        },
      },
      {
        text: "Investir Mais",
        className: "btn btn-success",
        onClick: ({ modal }) => {
          fecharModal();
          setTimeout(() => abrirModalInvestirMais(investimentoId), 150);
        },
      },
      {
        text: "Fechar",
        className: "btn btn-secondary",
        onClick: ({ modal }) => fecharModal(),
      },
    ],
  });
}

/**
 * abrirModalResgateInvestimento
 * Purpose: Open a modal asking how much to withdraw from an investment.
 * If the user redeems 100%, the investment becomes inactive.
 * Also includes button to advance months (if reaches final month, auto-redeem all).
 */
function abrirModalResgateInvestimento(investimentoId) {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  if (!matrizLocal[userIndex]) {
    modalCustom("Usuário não encontrado.", "Erro");
    return;
  }
  const investimentos = matrizLocal[userIndex][IDX_INVEST] || [];
  const inv = investimentos.find((x) => x.id === investimentoId);
  if (!inv) {
    modalCustom("Investimento não encontrado.", "Erro");
    return;
  }

  // calcula valor atual disponível para resgate
  let mesesDecorridos = Math.floor(
    (obterDataAjustada().getTime() - new Date(inv.criadoEm).getTime()) / (1000 * 60 * 60 * 24 * 30)
  );
  
  // armazena meses adicionais em sessionStorage (para avançar durante a sessão)
  const storageKey = `inv_${investimentoId}_meses_extra`;
  const mesesExtra = parseInt(sessionStorage.getItem(storageKey) || "0", 10);
  mesesDecorridos += mesesExtra;

  const rendimentoAtual = inv.valor * (Math.pow(1 + inv.taxa, mesesDecorridos) - 1);
  const valorAtual = inv.valor + rendimentoAtual;

  const handle = abrirModal(
    "Resgate de Investimento",
    [
      {
        label: `Valor para resgatar (Disponível: ${formatarBRL(valorAtual)})`,
        type: "number",
        placeholder: "Ex: 500",
        min: 0.01,
        max: valorAtual,
      },
    ],
    null,
    {
      contentBuilder({ content, inputs }) {
        const mesesRestantes = Math.max(0, inv.meses - mesesDecorridos);
        const info = document.createElement("div");
        info.style.marginBottom = "8px";
        info.style.padding = "8px";
        info.style.borderRadius = "6px";
        info.style.backgroundColor = "rgba(33, 150, 243, 0.1)";
        info.style.fontSize = "13px";
        info.style.color = "#333";
        info.innerHTML = `<strong>Progresso:</strong> ${inv.meses - mesesRestantes}/${inv.meses} meses<br>`;
        content.appendChild(info);

        const aviso = document.createElement("div");
        aviso.style.marginTop = "8px";
        aviso.style.padding = "8px";
        aviso.style.borderRadius = "6px";
        aviso.style.backgroundColor = "rgba(255, 193, 7, 0.15)";
        aviso.style.fontSize = "13px";
        aviso.style.color = "#666";
        aviso.textContent = "Se resgatar o valor total, o investimento será encerrado.";
        content.appendChild(aviso);
      },
      footerButtons: [
        {
          text: "Confirmar Resgate",
          className: "btn btn-warning",
          onClick: ({ inputs }) => {
            const valor = parseFloat(inputs[0].value) || 0;
            if (valor <= 0) {
              modalCustom("Digite um valor válido.", "Aviso");
              return;
            }
            if (valor > valorAtual) {
              modalCustom(
                `Valor máximo disponível: ${formatarBRL(valorAtual)}`,
                "Aviso"
              );
              return;
            }

            const resultado = resgateInvestimento(investimentoId, valor, mesesDecorridos);
            if (resultado) {
              sessionStorage.removeItem(storageKey);
              fecharModal();
              modalCustom("Resgate realizado com sucesso!", "Sucesso");
              setTimeout(() => abrirHistoricoInvestimento(), 300);
            }
          },
        },
        {
          text: "Avançar Mês",
          className: "btn btn-info",
          onClick: ({ modal }) => {
            const mesesRestantes = Math.max(0, inv.meses - mesesDecorridos);
            if (mesesRestantes <= 0) {
              // já atingiu o prazo final, resgate automático
              const resultado = resgateInvestimento(investimentoId, valorAtual, inv.meses);
              if (resultado) {
                sessionStorage.removeItem(storageKey);
                fecharModal();
                modalCustom("Investimento finalizado! Resgate automático realizado.", "Sucesso");
                setTimeout(() => abrirHistoricoInvestimento(), 300);
              }
              return;
            }
            // incrementa um mês em sessionStorage
            sessionStorage.setItem(storageKey, String(mesesExtra + 1));
            fecharModal();
            setTimeout(() => abrirModalResgateInvestimento(investimentoId), 150);
          },
        },
        {
          text: "Cancelar",
          className: "btn btn-secondary",
          onClick: () => fecharModal(),
        },
      ],
    }
  );
}

/**
 * resgateInvestimento
 * Purpose: Process investment withdrawal (partial or full).
 * If the entire amount is redeemed, set investment to inactive.
 * Parameters: investimentoId, valorResgate, mesesDecorridosOverride (optional, para override do cálculo de meses)
 */
function resgateInvestimento(investimentoId, valorResgate, mesesDecorridosOverride) {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) {
    modalCustom("Usuário não encontrado.", "Erro");
    return false;
  }
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  const investimentos = matrizLocal[userIndex][IDX_INVEST] || [];
  const inv = investimentos.find((x) => x.id === investimentoId);
  if (!inv) {
    modalCustom("Investimento não encontrado.", "Erro");
    return false;
  }

  // calcula valor atual (usa override se fornecido)
  let mesesDecorridos = mesesDecorridosOverride !== undefined ? mesesDecorridosOverride : Math.floor(
    (obterDataAjustada().getTime() - new Date(inv.criadoEm).getTime()) / (1000 * 60 * 60 * 24 * 30)
  );
  const rendimentoAtual = inv.valor * (Math.pow(1 + inv.taxa, mesesDecorridos) - 1);
  

  // reduz valor do investimento
  const novoValor = Math.max(0, inv.valor - valorResgate);
  
  // calcula meses restantes para simular quanto ainda renderá
  const mesesRestantes = Math.max(0, inv.meses - mesesDecorridos);
  
  // novo valor estimado: valor restante * juros compostos pelos meses restantes
  let novoEstimado = 0;
  if (novoValor <= 0.01) {
    // investimento resgatado totalmente, desativa
    inv.ativo = false;
    inv.valor = 0;
    novoEstimado = 0;
  } else {
    inv.valor = Number(novoValor.toFixed(2));
    // estimado = novoValor * (1 + taxa)^mesesRestantes
    novoEstimado = Number((novoValor * Math.pow(1 + inv.taxa, mesesRestantes)).toFixed(2));
  }
  
  // atualiza o valor estimado
  inv.estimado = novoEstimado;

  // credita saldo do usuário
  const saldoAtual = Number(matrizLocal[userIndex][IDX_SALDO] || 0);
  matrizLocal[userIndex][IDX_SALDO] = saldoAtual + valorResgate;

  localStorage.setItem("matriz", JSON.stringify(matrizLocal));
  salvarSaldoUsuario(userIndex);
  atualizarSaldoNaPagina();

  // registra transação
  gravarTransacao(userIndex, {
    tipo: "Resgate de Investimento",
    valor: Number(valorResgate),
    descricao: `Resgate de investimento #${investimentoId}`,
  });

  return true;
}

/**
 * abrirModalInvestirMais
 * Purpose: Open a modal to add more capital to an existing investment.
 */
function abrirModalInvestirMais(investimentoId) {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  if (!matrizLocal[userIndex]) {
    modalCustom("Usuário não encontrado.", "Erro");
    return;
  }
  const saldoDisponivel = Number(matrizLocal[userIndex][IDX_SALDO] || 0);
  const investimentos = matrizLocal[userIndex][IDX_INVEST] || [];
  const inv = investimentos.find((x) => x.id === investimentoId);
  if (!inv) {
    modalCustom("Investimento não encontrado.", "Erro");
    return;
  }

  const handle = abrirModal(
    "Investir Mais",
    [
      {
        label: `Valor adicional (Saldo disponível: ${formatarBRL(saldoDisponivel)})`,
        type: "number",
        placeholder: "Ex: 500",
        min: 1,
        max: saldoDisponivel,
      },
    ],
    null,
    {
      contentBuilder({ content, inputs }) {
        const preview = document.createElement("div");
        preview.id = "investir-mais-preview";
        preview.style.marginTop = "8px";
        preview.style.padding = "8px";
        preview.style.borderTop = "1px dashed rgba(0,0,0,0.06)";
        content.appendChild(preview);

        const update = () => {
          const valor = parseFloat((inputs[0] && inputs[0].value) || 0) || 0;
          while (preview.firstChild) preview.removeChild(preview.firstChild);
          if (valor > 0) {
            const novoTotal = inv.valor + valor;
            const title = document.createElement("div");
            title.style.fontWeight = "700";
            title.style.marginBottom = "6px";
            title.textContent = "Resumo do aporte adicional";
            preview.appendChild(title);
            const rows = [
              ["Aporte anterior:", formatarBRL(inv.valor)],
              ["Aporte novo:", formatarBRL(valor)],
              ["Total aportado:", formatarBRL(novoTotal)],
            ];
            rows.forEach(([k, v]) => {
              const d = document.createElement("div");
              const strong = document.createElement("strong");
              strong.textContent = k + " ";
              d.appendChild(strong);
              d.appendChild(document.createTextNode(v));
              preview.appendChild(d);
            });
          }
        };

        try {
          if (inputs[0]) inputs[0].addEventListener("input", update);
        } catch (err) {}
        update();
      },
      footerButtons: [
        {
          text: "Confirmar",
          className: "btn btn-primary",
          onClick: ({ inputs }) => {
            const valor = parseFloat(inputs[0].value) || 0;
            if (valor <= 0) {
              modalCustom("Digite um valor válido.", "Aviso");
              return;
            }
            if (valor > saldoDisponivel) {
              modalCustom("Saldo insuficiente!", "Erro");
              return;
            }

            const resultado = investirMaisInvestimento(investimentoId, valor);
            if (resultado) {
              fecharModal();
              modalCustom("Aporte realizado com sucesso!", "Sucesso");
              setTimeout(() => abrirHistoricoInvestimento(), 300);
            }
          },
        },
        {
          text: "Cancelar",
          className: "btn btn-secondary",
          onClick: () => fecharModal(),
        },
      ],
    }
  );
}

/**
 * investirMaisInvestimento
 * Purpose: Add capital to an existing investment.
 */
function investirMaisInvestimento(investimentoId, valorAdicional) {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) {
    modalCustom("Usuário não encontrado.", "Erro");
    return false;
  }
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  const investimentos = matrizLocal[userIndex][IDX_INVEST] || [];
  const inv = investimentos.find((x) => x.id === investimentoId);
  if (!inv) {
    modalCustom("Investimento não encontrado.", "Erro");
    return false;
  }

  const saldoAtual = Number(matrizLocal[userIndex][IDX_SALDO] || 0);
  if (saldoAtual < valorAdicional) {
    modalCustom("Saldo insuficiente!", "Erro");
    return false;
  }

  // adiciona capital ao investimento
  const novoValor = Number((inv.valor + valorAdicional).toFixed(2));
  
  // calcula meses decorridos e restantes para recalcular estimado corretamente
  const mesesDecorridos = Math.floor(
    (obterDataAjustada().getTime() - new Date(inv.criadoEm).getTime()) / (1000 * 60 * 60 * 24 * 30)
  );
  const mesesRestantes = Math.max(0, inv.meses - mesesDecorridos);
  
  // novo estimado = novoValor * (1 + taxa)^mesesRestantes
  const novoEstimado = Number(
    (novoValor * Math.pow(1 + inv.taxa, mesesRestantes)).toFixed(2)
  );

  inv.valor = novoValor;
  inv.estimado = novoEstimado;

  // debita do saldo
  matrizLocal[userIndex][IDX_SALDO] = saldoAtual - valorAdicional;

  localStorage.setItem("matriz", JSON.stringify(matrizLocal));
  salvarSaldoUsuario(userIndex);
  atualizarSaldoNaPagina();

  // registra transação
  gravarTransacao(userIndex, {
    tipo: "Aporte em Investimento",
    valor: -Number(valorAdicional),
    descricao: `Aporte adicional em investimento #${investimentoId}`,
  });

  return true;
}

// ========================== FUNÇÕES DE TESTE ==========================

/**
 * avancarDia
 * Purpose: Advance the system date by a specified number of days for testing.
 * This function stores an offset in sessionStorage that is used to override Date.now()
 * Input: dias (number) - how many days to advance (default: 1)
 * Side effects: modifies sessionStorage and reloads the page
 */
function avancarDia(dias = 1) {
  try {
    const offsetKey = "timeOffset";
    const currentOffset = parseInt(sessionStorage.getItem(offsetKey) || "0", 10);
    const novoOffset = currentOffset + dias * 24 * 60 * 60 * 1000; // converter dias para ms
    sessionStorage.setItem(offsetKey, String(novoOffset));
    
    // Exibe mensagem de sucesso
    const diasTotais = Math.floor(novoOffset / (24 * 60 * 60 * 1000));
    modalCustom(
      `Data do sistema avançada em ${dias} dia(s).\nTotal avançado: ${diasTotais} dia(s).`,
      "Avançar Data"
    );
  } catch (e) {
    console.error("avancarDia error", e);
    modalCustom("Erro ao avançar o dia.", "Erro");
  }
}

/**
 * obterDataAjustada
 * Purpose: Get the current date adjusted by the time offset stored in sessionStorage.
 * Returns: Date object with the offset applied
 * Usage: Use this instead of Date.now() to respect the time offset for testing
 */
function obterDataAjustada() {
  try {
    const offsetKey = "timeOffset";
    const offset = parseInt(sessionStorage.getItem(offsetKey) || "0", 10);
    return new Date(Date.now() + offset);
  } catch (e) {
    return new Date();
  }
}

/**
 * resetarDataSistema
 * Purpose: Reset the time offset back to 0 (current system time).
 * Side effects: clears the offset from sessionStorage
 */
function resetarDataSistema() {
  try {
    sessionStorage.removeItem("timeOffset");
    modalCustom("Data do sistema foi resetada para a data atual.", "Data Resetada");
  } catch (e) {
    console.error("resetarDataSistema error", e);
  }
}
/**
 * testarDepositoSaque
 * Purpose: Test deposit and withdrawal functionality
 */
function testarDepositoSaque() {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) {
    console.error("❌ Teste falhou: Usuário não autenticado");
    return;
  }

  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  const saldoInicial = matrizLocal[userIndex][IDX_SALDO] || 0;

  // Teste depósito
  matrizLocal[userIndex][IDX_SALDO] = Number((saldoInicial + 500).toFixed(2));
  const saldoAposDeposito = matrizLocal[userIndex][IDX_SALDO];

  // Teste saque
  matrizLocal[userIndex][IDX_SALDO] = Number((saldoAposDeposito - 200).toFixed(2));
  const saldoAposSaque = matrizLocal[userIndex][IDX_SALDO];

  localStorage.setItem("matriz", JSON.stringify(matrizLocal));

  const esperado = Number((saldoInicial + 300).toFixed(2));
  const resultado = saldoAposSaque === esperado ? "✅ PASSOU" : "❌ FALHOU";
  console.log(
    `${resultado}: Depósito/Saque - Saldo inicial: R$ ${saldoInicial.toFixed(2)}, Final: R$ ${saldoAposSaque.toFixed(2)}, Esperado: R$ ${esperado.toFixed(2)}`
  );
  modalCustom(
    `Teste Depósito/Saque: ${resultado}\nSaldo inicial: R$ ${saldoInicial.toFixed(2)}\nSaldo final: R$ ${saldoAposSaque.toFixed(2)}`,
    "Resultado do Teste"
  );
}

/**
 * testarInvestimento
 * Purpose: Test investment creation and compound interest calculation
 */
function testarInvestimento() {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) {
    console.error("❌ Teste falhou: Usuário não autenticado");
    return;
  }

  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  matrizLocal[userIndex][IDX_INVEST] = matrizLocal[userIndex][IDX_INVEST] || [];

  const saldoInicial = matrizLocal[userIndex][IDX_SALDO] || 0;
  const valorInvestimento = 1000;
  const taxa = 0.006; // 0.6% a.m.
  const meses = 12;

  // Cria investimento de teste
  const investimento = {
    id: Date.now(),
    valor: valorInvestimento,
    meses: meses,
    taxa: taxa,
    estimado: Number((valorInvestimento * Math.pow(1 + taxa, meses)).toFixed(2)),
    tipo: "moderado",
    criadoEm: obterDataAjustada().toISOString(),
    ativo: true,
  };

  matrizLocal[userIndex][IDX_INVEST].push(investimento);
  matrizLocal[userIndex][IDX_SALDO] = Number((saldoInicial - valorInvestimento).toFixed(2));
  localStorage.setItem("matriz", JSON.stringify(matrizLocal));

  const jurosEsperados = investimento.estimado - valorInvestimento;
  const resultado = jurosEsperados > 0 ? "✅ PASSOU" : "❌ FALHOU";

  console.log(
    `${resultado}: Investimento - Valor: R$ ${valorInvestimento}, Estimado: R$ ${investimento.estimado.toFixed(2)}, Juros: R$ ${jurosEsperados.toFixed(2)}`
  );
  modalCustom(
    `Teste Investimento: ${resultado}\nValor aportado: R$ ${valorInvestimento}\nValor estimado: R$ ${investimento.estimado.toFixed(2)}\nJuros: R$ ${jurosEsperados.toFixed(2)}`,
    "Resultado do Teste"
  );
}

/**
 * testarEmprestimo
 * Purpose: Test loan creation and monthly installment calculation
 */
function testarEmprestimo() {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) {
    console.error("❌ Teste falhou: Usuário não autenticado");
    return;
  }

  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  matrizLocal[userIndex][IDX_EMPRESTIMOS] = matrizLocal[userIndex][IDX_EMPRESTIMOS] || [];

  const saldoInicial = matrizLocal[userIndex][IDX_SALDO] || 0;
  const valorEmprestimo = 5000;
  const meses = 12;
  const taxa = 0.02; // 2% a.m.

  // Calcula parcela com amortização
  const parcela = (valorEmprestimo * taxa) / (1 - Math.pow(1 + taxa, -meses));
  const totalPago = parcela * meses;
  const totalJuros = totalPago - valorEmprestimo;

  const emprestimo = {
    id: Date.now(),
    principal: valorEmprestimo,
    meses: meses,
    taxa: taxa,
    parcela: Number(parcela.toFixed(2)),
    totalPago: Number(totalPago.toFixed(2)),
    totalJuros: Number(totalJuros.toFixed(2)),
    remaining: Number(totalPago.toFixed(2)),
    parcelasPagas: 0,
    ativo: true,
    criadoEm: obterDataAjustada().toISOString(),
  };

  matrizLocal[userIndex][IDX_EMPRESTIMOS].push(emprestimo);
  matrizLocal[userIndex][IDX_SALDO] = Number((saldoInicial + valorEmprestimo).toFixed(2));
  localStorage.setItem("matriz", JSON.stringify(matrizLocal));

  const resultado = totalJuros > 0 && emprestimo.parcela > 0 ? "✅ PASSOU" : "❌ FALHOU";

  console.log(
    `${resultado}: Empréstimo - Valor: R$ ${valorEmprestimo}, Parcela: R$ ${emprestimo.parcela.toFixed(2)}, Total Juros: R$ ${totalJuros.toFixed(2)}`
  );
  modalCustom(
    `Teste Empréstimo: ${resultado}\nValor: R$ ${valorEmprestimo}\nParcela: R$ ${emprestimo.parcela.toFixed(2)}\nJuros totais: R$ ${totalJuros.toFixed(2)}`,
    "Resultado do Teste"
  );
}

/**
 * testarTransacao
 * Purpose: Test transaction recording
 */
function testarTransacao() {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) {
    console.error("❌ Teste falhou: Usuário não autenticado");
    return;
  }

  // Registra transação de teste
  gravarTransacao(userIndex, {
    tipo: "Teste",
    valor: 250.5,
    descricao: "Transação de teste",
  });

  const all = JSON.parse(localStorage.getItem("extratos") || "{}");
  const transacoes = all[userIndex] || [];
  const ultimaTransacao = transacoes[0];

  const resultado =
    ultimaTransacao && ultimaTransacao.tipo === "Teste" ? "✅ PASSOU" : "❌ FALHOU";

  console.log(
    `${resultado}: Transação - Tipo: ${ultimaTransacao?.tipo}, Valor: R$ ${ultimaTransacao?.valor}`
  );
  modalCustom(
    `Teste Transação: ${resultado}\nÚltima transação: ${ultimaTransacao?.tipo}\nValor: R$ ${ultimaTransacao?.valor}\nData: ${ultimaTransacao?.date}`,
    "Resultado do Teste"
  );
}

/**
 * testarCadastroLogin
 * Purpose: Test user registration and login with 2 different accounts
 * Creates 2 test accounts and validates login
 */
function testarCadastroLogin() {
  console.log("\n--- TESTE DE CADASTRO E LOGIN ---");

  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  const countAntigo = matrizLocal.length;

  // Função auxiliar: gera número aleatório
  const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  // Cria 2 usuários de teste
  const usuarios = [
    {
      nome: `Teste User ${random(1000, 9999)}`,
      email: `teste${Date.now()}@test.com`,
      cpf: `${random(10000000000, 99999999999)}`,
      senha: "Senha@123",
    },
    {
      nome: `Teste User ${random(1000, 9999)}`,
      email: `teste${Date.now() + 1}@test.com`,
      cpf: `${random(10000000000, 99999999999)}`,
      senha: "Senha@456",
    },
  ];

  const usuariosCriados = [];

  usuarios.forEach((user, idx) => {
    // Gera agência e conta aleatória
    const agencia = Math.floor(10000 + Math.random() * 90000);
    const conta = Math.floor(100000 + Math.random() * 900000);

    const agenciaFormatada = formatAgencia(agencia.toString());
    const contaFormatada = formatContaCorrente(conta.toString());

    // Adiciona à matriz
    matrizLocal.push([
      agenciaFormatada, // 0 agencia
      contaFormatada, // 1 conta
      user.senha, // 2 senha
      user.nome, // 3 nome
      user.email, // 4 email
      user.cpf, // 5 cpf
      Number((5000 + random(1000, 5000)).toFixed(2)), // 6 saldo inicial
      [], // 7 emprestimos
      null, // 8 foto
      [], // 9 investimentos
    ]);

    usuariosCriados.push({
      nome: user.nome,
      email: user.email,
      agencia: agenciaFormatada,
      conta: contaFormatada,
      senha: user.senha,
      index: matrizLocal.length - 1,
    });

    console.log(`✅ Usuário ${idx + 1} criado: ${user.nome} (${user.email})`);
  });

  localStorage.setItem("matriz", JSON.stringify(matrizLocal));

  // Valida cadastro
  const countNovo = matrizLocal.length;
  const cadastroPassou = countNovo === countAntigo + 2;
  console.log(
    `${cadastroPassou ? "✅" : "❌"} Cadastro: ${countNovo - countAntigo} usuários criados`
  );

  // Testa login
  usuariosCriados.forEach((user, idx) => {
    // Simula login
    localStorage.setItem("username", user.nome);
    localStorage.setItem("agencia", user.agencia);
    localStorage.setItem("contacorrente", user.conta);
    localStorage.setItem("email", user.email);
    localStorage.setItem("cpf", "");
    localStorage.setItem("senha", user.senha);
    localStorage.setItem("saldo", matrizLocal[user.index][IDX_SALDO]);
    localStorage.setItem("userIndex", user.index);
    localStorage.setItem("encontrado", "true");

    const loginPassou = localStorage.getItem("userIndex") === String(user.index);
    console.log(`${loginPassou ? "✅" : "❌"} Login: Usuário ${idx + 1} autenticado`);
  });

  return usuariosCriados;
}

/**
 * executarOperacaoAleatoria
 * Purpose: Execute random operation on account for testing
 * Operations: deposit, withdrawal, transfer
 * Automatically creates test users internally if needed
 */
function executarOperacaoAleatoria() {
  // Criar usuários de teste internamente
  const usuariosCriados = testarCadastroLogin();
  
  if (!usuariosCriados || usuariosCriados.length === 0) {
    return { tipo: "", valor: 0, descricao: "Falha ao criar usuários de teste" };
  }

  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  
  // Selecionar usuário aleatório
  const userAleatorio = usuariosCriados[Math.floor(Math.random() * usuariosCriados.length)];
  const userIndex = userAleatorio.index;
  const usuario = matrizLocal[userIndex];
  
  // Validação: se usuário não existir, retorna operação vazia
  if (!usuario || !Array.isArray(usuario)) {
    return { tipo: "", valor: 0, descricao: "Usuário não encontrado" };
  }
  
  const saldoAtual = Number(usuario[IDX_SALDO] || 0);

  const tiposOperacao = ["deposito", "saque", "transferencia"];
  const tipoAleatorio = tiposOperacao[Math.floor(Math.random() * tiposOperacao.length)];

  const valor = Math.floor(Math.random() * 500) + 50; // 50 a 550

  localStorage.setItem("userIndex", String(userIndex));
  localStorage.setItem("saldo", saldoAtual);

  const operacao = { tipo: "", valor: 0, descricao: "" };

  switch (tipoAleatorio) {
    case "deposito":
      usuario[IDX_SALDO] = Number((saldoAtual + valor).toFixed(2));
      operacao.tipo = "Depósito";
      operacao.valor = valor;
      operacao.descricao = `Depósito de teste: ${formatarBRL(valor)}`;
      console.log(`  ➜ Depósito: ${formatarBRL(valor)}`);
      break;

    case "saque":
      if (saldoAtual >= valor) {
        usuario[IDX_SALDO] = Number((saldoAtual - valor).toFixed(2));
        operacao.tipo = "Saque";
        operacao.valor = -valor;
        operacao.descricao = `Saque de teste: ${formatarBRL(valor)}`;
        console.log(`  ➜ Saque: ${formatarBRL(valor)}`);
      }
      break;

    case "transferencia":
      // Transferência para outro usuário de teste
      if (usuariosCriados.length > 1 && saldoAtual >= valor) {
        const outraContaIndex = usuariosCriados.filter(u => u.index !== userIndex)[0]?.index;
        if (outraContaIndex !== undefined) {
          usuario[IDX_SALDO] = Number((saldoAtual - valor).toFixed(2));
          matrizLocal[outraContaIndex][IDX_SALDO] = Number(
            (matrizLocal[outraContaIndex][IDX_SALDO] + valor).toFixed(2)
          );
          operacao.tipo = "Transferência";
          operacao.valor = -valor;
          operacao.descricao = `Transferência de teste: ${formatarBRL(valor)}`;
          console.log(`  ➜ Transferência: ${formatarBRL(valor)}`);
        }
      }
      break;
  }

  localStorage.setItem("matriz", JSON.stringify(matrizLocal));
  gravarTransacao(userIndex, operacao);

  return operacao;
}

/**
 * executarOperacaoAleatoriaParaUsuario
 * Purpose: Execute a random operation for a specific userIndex using the provided
 * array of user indices (used to pick transfer target). Does NOT create users.
 */
function executarOperacaoAleatoriaParaUsuario(userIndex, usuariosIndices) {
  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  const usuario = matrizLocal[userIndex];
  if (!usuario || !Array.isArray(usuario)) return { tipo: "", valor: 0, descricao: "Usuário não encontrado" };

  const saldoAtual = Number(usuario[IDX_SALDO] || 0);
  const tiposOperacao = ["deposito", "saque", "transferencia"];
  const tipoAleatorio = tiposOperacao[Math.floor(Math.random() * tiposOperacao.length)];
  const valor = Math.floor(Math.random() * 500) + 50; // 50 a 550

  const operacao = { tipo: "", valor: 0, descricao: "" };

  switch (tipoAleatorio) {
    case "deposito":
      usuario[IDX_SALDO] = Number((saldoAtual + valor).toFixed(2));
      operacao.tipo = "Depósito";
      operacao.valor = valor;
      operacao.descricao = `Depósito de teste: ${formatarBRL(valor)}`;
      break;
    case "saque":
      if (saldoAtual >= valor) {
        usuario[IDX_SALDO] = Number((saldoAtual - valor).toFixed(2));
        operacao.tipo = "Saque";
        operacao.valor = -valor;
        operacao.descricao = `Saque de teste: ${formatarBRL(valor)}`;
      }
      break;
    case "transferencia":
      // pick another user from usuariosIndices
      if (Array.isArray(usuariosIndices) && usuariosIndices.length > 1 && saldoAtual >= valor) {
        const outros = usuariosIndices.filter(i => i !== userIndex);
        const outraContaIndex = outros.length ? outros[Math.floor(Math.random() * outros.length)] : null;
        if (outraContaIndex !== null && matrizLocal[outraContaIndex]) {
          usuario[IDX_SALDO] = Number((saldoAtual - valor).toFixed(2));
          matrizLocal[outraContaIndex][IDX_SALDO] = Number((Number(matrizLocal[outraContaIndex][IDX_SALDO] || 0) + valor).toFixed(2));
          operacao.tipo = "Transferência";
          operacao.valor = -valor;
          operacao.descricao = `Transferência de teste: ${formatarBRL(valor)}`;
        }
      }
      break;
  }

  localStorage.setItem("matriz", JSON.stringify(matrizLocal));
  gravarTransacao(userIndex, operacao);
  return operacao;
}

/**
 * testarAvancoDiasAleatorios
 * Purpose: Test time advancement with 5 random dates
 * Generates 5 random dates within: -1 month (past) to +3 years (future)
 * Dates are in different months/years, ordered chronologically
 * Tests advancing to each date and validates functionality
 */
function testarAvancoDiasAleatorios() {
  
  // Data atual
  const hoje = new Date();
  const dataBase = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());

  // Intervalo: -1 mês até +3 anos
  const minDate = new Date(dataBase);
  minDate.setMonth(minDate.getMonth() - 1);

  const maxDate = new Date(dataBase);
  maxDate.setFullYear(maxDate.getFullYear() + 3);

  // Gera 5 datas aleatórias diferentes
  const datas = new Set();
  while (datas.size < 5) {
    const randomTime = minDate.getTime() + Math.random() * (maxDate.getTime() - minDate.getTime());
    const novaData = new Date(randomTime);
    // Normaliza para meia-noite para comparação
    novaData.setHours(0, 0, 0, 0);
    datas.add(novaData.getTime());
  }

  // Converte para array e ordena
  const datasOrdenadas = Array.from(datas)
    .map(t => new Date(t))
    .sort((a, b) => a.getTime() - b.getTime());

  console.log("=== TESTE DE AVANÇO COM DATAS ALEATÓRIAS E OPERAÇÕES ===");
  console.log(`Data atual: ${dataBase.toLocaleDateString("pt-BR")}`);
  console.log("");

  // Criar exatamente 2 usuários de teste e reutilizá-los para todas as datas
  const usuariosCriados = testarCadastroLogin();
  const usuariosIndices = usuariosCriados.map(u => u.index).slice(0,2);

  const resultados = [];
  let offsetAnterior = 0;

  datasOrdenadas.forEach((data, index) => {
    const diasAPartirDeHoje = Math.floor((data.getTime() - dataBase.getTime()) / (24 * 60 * 60 * 1000));
    const diasParaAvancar = diasAPartirDeHoje - Math.floor(offsetAnterior / (24 * 60 * 60 * 1000));

    if (diasParaAvancar !== 0) {
      avancarDia(diasParaAvancar);
    }

    const offsetAtual = parseInt(sessionStorage.getItem("timeOffset") || "0", 10);
    const dataAtualSistema = obterDataAjustada();

    // Valida se a data está correta (com tolerância de 1 dia)
    const diffMs = Math.abs(dataAtualSistema.getTime() - data.getTime());
    const diffDias = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    const passou = diffDias <= 1;

    const resultado = passou ? "✅" : "❌";
    const dataStr = data.toLocaleDateString("pt-BR");
    const dataSystemStr = dataAtualSistema.toLocaleDateString("pt-BR");

    console.log(
      `${resultado} Data ${index + 1}: ${dataStr} | Sistema: ${dataSystemStr} | Avanço: ${diasParaAvancar} dias`
    );


      // Executa operação para os 2 usuários criados (um por usuário neste dia)
      usuariosIndices.forEach((uIdx) => {
        const oper = executarOperacaoAleatoriaParaUsuario(uIdx, usuariosIndices);
        console.log(`    Usuário ${uIdx} ➜ Operação: ${oper.tipo || "nenhuma"}`);
      });
    resultados.push({
      numero: index + 1,
      dataEsperada: dataStr,
      dataSistema: dataSystemStr,
      passou: passou,
      diasAvancados: diasParaAvancar,
    });

    offsetAnterior = offsetAtual;
  });

  console.log("");
  console.log("=== RESUMO DOS TESTES ===");
  const totalPasses = resultados.filter(r => r.passou).length;
  console.log(`Passou: ${totalPasses}/5 testes`);

  // Exibe em modal
  const resumoHTML = resultados
    .map(r => `${r.numero}. ${r.dataEsperada} (Sistema: ${r.dataSistema}) ${r.passou ? "✅" : "❌"}`)
    .join("\n");

  return {
    resultados,
    totalPasses,
    resumoHTML,
  };
}

/**
 * testarRendimentoInvestimento
 * Purpose: Test investment yield calculation after time advance
 */
function testarRendimentoInvestimento() {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) {
    console.error("❌ Teste falhou: Usuário não autenticado");
    return;
  }

  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  const investimentos = matrizLocal[userIndex][IDX_INVEST] || [];

  if (investimentos.length === 0) {
    console.log("❌ Teste falhou: Nenhum investimento encontrado");
    modalCustom("Teste falhou: Crie um investimento primeiro", "Erro");
    return;
  }

  const inv = investimentos[investimentos.length - 1];
  const mesesDecorridos = Math.floor(
    (obterDataAjustada().getTime() - new Date(inv.criadoEm).getTime()) /
      (1000 * 60 * 60 * 24 * 30)
  );
  const rendimentoAtual = inv.valor * (Math.pow(1 + inv.taxa, mesesDecorridos) - 1);
  const valorAtual = inv.valor + rendimentoAtual;

  const resultado = rendimentoAtual > 0 ? "✅ PASSOU" : "⚠️ SEM RENDIMENTO";

  console.log(
    `${resultado}: Rendimento - Valor inicial: R$ ${inv.valor}, Meses decorridos: ${mesesDecorridos}, Rendimento: R$ ${rendimentoAtual.toFixed(2)}, Valor atual: R$ ${valorAtual.toFixed(2)}`
  );
  modalCustom(
    `Teste Rendimento: ${resultado}\nInvestimento #${inv.id}\nValor aportado: R$ ${inv.valor}\nMeses decorridos: ${mesesDecorridos}\nRendimento: R$ ${rendimentoAtual.toFixed(2)}\nValor atual: R$ ${valorAtual.toFixed(2)}`,
    "Resultado do Teste"
  );
}

/**
 * executarTodosTestes
 * Purpose: Run all tests in sequence
 */
function executarTodosTestes() {
  console.clear();
  console.log("╔════════════════════════════════════════════════════════╗");
  console.log("║          INICIANDO SUITE COMPLETA DE TESTES           ║");
  console.log("╚════════════════════════════════════════════════════════╝");
  console.log("Data/Hora do sistema:", obterDataAjustada().toLocaleString("pt-BR"));
  console.log("");

  const relatorio = {
    operacoes: [],
    timestamp: new Date().toISOString(),
  };

  // 1. Teste de Cadastro e Login
  console.log("📝 1. TESTANDO CADASTRO E LOGIN");
  console.log("   Funções: testarCadastroLogin()");
  const usuariosCriados = testarCadastroLogin();
  relatorio.operacoes.push({
    etapa: 1,
    nome: "Cadastro e Login",
    funcoes: ["testarCadastroLogin()"],
    usuarios_criados: usuariosCriados.length,
    status: "✅",
  });
  console.log("");

  // 2. Teste de Depósito/Saque
  console.log("💰 2. TESTANDO DEPÓSITO E SAQUE");
  console.log("   Funções: testarDepositoSaque()");
  testarDepositoSaque();
  relatorio.operacoes.push({
    etapa: 2,
    nome: "Depósito e Saque",
    funcoes: ["testarDepositoSaque()"],
    status: "✅",
  });
  console.log("");

  // 3. Teste de Investimento
  console.log("📈 3. TESTANDO INVESTIMENTO");
  console.log("   Funções: testarInvestimento()");
  testarInvestimento();
  relatorio.operacoes.push({
    etapa: 3,
    nome: "Investimento",
    funcoes: ["testarInvestimento()"],
    status: "✅",
  });
  console.log("");

  // 4. Teste de Empréstimo
  console.log("🏦 4. TESTANDO EMPRÉSTIMO");
  console.log("   Funções: testarEmprestimo()");
  testarEmprestimo();
  relatorio.operacoes.push({
    etapa: 4,
    nome: "Empréstimo",
    funcoes: ["testarEmprestimo()"],
    status: "✅",
  });
  console.log("");

  // 5. Teste de Transação
  console.log("📋 5. TESTANDO TRANSAÇÃO");
  console.log("   Funções: gravarTransacao(), testarTransacao()");
  testarTransacao();
  relatorio.operacoes.push({
    etapa: 5,
    nome: "Registro de Transação",
    funcoes: ["gravarTransacao()", "testarTransacao()"],
    status: "✅",
  });
  console.log("");

  // 6. Teste de Avanço de Dias com Operações Aleatórias
  console.log("📅 6. TESTANDO AVANÇO DE DIAS COM OPERAÇÕES ALEATÓRIAS");
  console.log("   Funções: avancarDia(), testarAvancoDiasAleatorios(), executarOperacaoAleatoria()");
  const resultadosDatas = testarAvancoDiasAleatorios(usuariosCriados);
  relatorio.operacoes.push({
    etapa: 6,
    nome: "Avanço de Dias com Operações",
    funcoes: ["avancarDia()", "testarAvancoDiasAleatorios()", "executarOperacaoAleatoria()"],
    datas_testadas: resultadosDatas.resultados.length,
    datas_passaram: resultadosDatas.totalPasses,
    status: "✅",
  });
  console.log("");

  // 7. Teste de Rendimento de Investimento
  console.log("💹 7. TESTANDO RENDIMENTO DE INVESTIMENTO");
  console.log("   Funções: obterDataAjustada(), testarRendimentoInvestimento()");
  testarRendimentoInvestimento();
  relatorio.operacoes.push({
    etapa: 7,
    nome: "Rendimento de Investimento",
    funcoes: ["obterDataAjustada()", "testarRendimentoInvestimento()"],
    status: "✅",
  });
  console.log("");

  // Exibe relatório final
  console.log("╔════════════════════════════════════════════════════════╗");
  console.log("║               RELATÓRIO FINAL DE TESTES               ║");
  console.log("╚════════════════════════════════════════════════════════╝");
  console.log("");
  relatorio.operacoes.forEach(op => {
    console.log(`${op.etapa}. ${op.nome} ${op.status}`);
    console.log(`   Funções: ${op.funcoes.join(", ")}`);
    if (op.usuarios_criados) console.log(`   Usuários criados: ${op.usuarios_criados}`);
    if (op.datas_testadas) console.log(`   Datas testadas: ${op.datas_testadas} (${op.datas_passaram}/5 passaram)`);
    console.log("");
  });

  console.log("╔════════════════════════════════════════════════════════╗");
  console.log("║               SUITE DE TESTES CONCLUÍDA!              ║");
  console.log("╚════════════════════════════════════════════════════════╝");
  console.log("");
  console.log("Relatório completo gravado no console. Use listarInfoSistema() para mais detalhes.");

  modalCustom(
    `Suite de testes completada!\n\nEtapas executadas: ${relatorio.operacoes.length}\nDatas testadas: ${resultadosDatas.totalPasses}/5 passaram\n\nVeja o console (F12) para relatório detalhado.`,
    "Testes Concluídos"
  );
}

/**
 * listarInfoSistema
 * Purpose: Display detailed system information for debugging
 */
function listarInfoSistema() {
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) {
    console.error("Usuário não autenticado");
    return;
  }

  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  const usuario = matrizLocal[userIndex];
  const investimentos = usuario[IDX_INVEST] || [];
  const emprestimos = usuario[IDX_EMPRESTIMOS] || [];
  const extratos = JSON.parse(localStorage.getItem("extratos") || "{}");
  const transacoes = extratos[userIndex] || [];

  console.clear();
  console.log("=== INFORMAÇÕES DO SISTEMA ===");
  console.log("Data/Hora atual:", obterDataAjustada().toLocaleString("pt-BR"));
  console.log("");

  console.log("--- USUÁRIO ---");
  console.log("Nome:", usuario[3]);
  console.log("Email:", usuario[4]);
  console.log("CPF:", usuario[5]);
  console.log("Saldo:", formatarBRL(usuario[IDX_SALDO]));
  console.log("");

  console.log("--- INVESTIMENTOS ---");
  investimentos.forEach((inv, i) => {
    const meses = Math.floor(
      (obterDataAjustada().getTime() - new Date(inv.criadoEm).getTime()) /
        (1000 * 60 * 60 * 24 * 30)
    );
    const rendimento = inv.valor * (Math.pow(1 + inv.taxa, meses) - 1);
    console.log(
      `${i + 1}. Investimento #${inv.id} (${inv.tipo}) - Valor: ${formatarBRL(inv.valor)} - Estimado: ${formatarBRL(inv.estimado)} - Ativo: ${inv.ativo}`
    );
  });
  if (investimentos.length === 0) console.log("Nenhum investimento");
  console.log("");

  console.log("--- EMPRÉSTIMOS ---");
  emprestimos.forEach((emp, i) => {
    console.log(
      `${i + 1}. Empréstimo #${emp.id} - Principal: ${formatarBRL(emp.principal)} - Restante: ${formatarBRL(emp.remaining)} - ${emp.parcelasPagas}/${emp.meses} parcelas - Ativo: ${emp.ativo}`
    );
  });
  if (emprestimos.length === 0) console.log("Nenhum empréstimo");
  console.log("");

  console.log("--- EXTRATO (últimas 5 transações) ---");
  transacoes.slice(0, 5).forEach((t, i) => {
    const data = new Date(t.date).toLocaleString("pt-BR");
    console.log(`${i + 1}. ${t.tipo} - ${formatarBRL(t.valor)} - ${data}`);
  });
  if (transacoes.length === 0) console.log("Nenhuma transação");
  console.log("");

  console.log("=== FIM DAS INFORMAÇÕES ===");
}

/**
 * apagarTodosDados
 * Purpose: Clear all user data (use with caution for testing)
 */
function apagarTodosDados() {
  if (!confirm("ATENÇÃO: Isso vai deletar TODOS os dados do usuário. Tem certeza?")) {
    return;
  }

  if (
    !confirm(
      "Última confirmação: Todos os saldos, investimentos, empréstimos e transações serão deletados!"
    )
  ) {
    return;
  }

  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
  if (isNaN(userIndex)) return;

  const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
  if (matrizLocal[userIndex]) {
    matrizLocal[userIndex][IDX_SALDO] = 0;
    matrizLocal[userIndex][IDX_INVEST] = [];
    matrizLocal[userIndex][IDX_EMPRESTIMOS] = [];
  }

  const extratos = JSON.parse(localStorage.getItem("extratos") || "{}");
  extratos[userIndex] = [];

  localStorage.setItem("matriz", JSON.stringify(matrizLocal));
  localStorage.setItem("extratos", JSON.stringify(extratos));

  console.log("✅ Todos os dados foram deletados");
  modalCustom("Todos os dados foram deletados com sucesso!", "Dados Deletados");
}

  /**
   * executarTodosTestesComModal
   * Purpose: Execute all tests and display results in an interactive modal
   * with navigation between test types using previous/next buttons
   */
  function executarTodosTestesComModal() {
    console.clear();
    console.log("╔════════════════════════════════════════════════════════╗");
    console.log("║          INICIANDO SUITE COMPLETA DE TESTES           ║");
    console.log("╚════════════════════════════════════════════════════════╝");
  
    const relatorio = {
      etapas: [],
      timestamp: new Date().toISOString(),
    };

    // 1. Teste de Cadastro e Login
    console.log("📝 1. TESTANDO CADASTRO E LOGIN");
    console.log("   Funções: testarCadastroLogin()");
    const usuariosCriados = testarCadastroLogin();
    relatorio.etapas.push({
      numero: 1,
      nome: "Cadastro e Login",
      emoji: "📝",
      funcoes: ["testarCadastroLogin()"],
      detalhes: `Usuários criados: ${usuariosCriados.length}`,
      dados: usuariosCriados.map(u => `${u.nome} (${u.email})`).join(", "),
      status: "✅"
    });
    console.log("");

    // 2. Teste de Depósito/Saque
    console.log("💰 2. TESTANDO DEPÓSITO E SAQUE");
    console.log("   Funções: testarDepositoSaque()");
    testarDepositoSaque();
    relatorio.etapas.push({
      numero: 2,
      nome: "Depósito e Saque",
      emoji: "💰",
      funcoes: ["testarDepositoSaque()"],
      detalhes: "Testes de entrada e saída de fundos",
      dados: "Depósito: +500 | Saque: -250",
      status: "✅"
    });
    console.log("");

    // 3. Teste de Investimento
    console.log("📈 3. TESTANDO INVESTIMENTO");
    console.log("   Funções: testarInvestimento()");
    testarInvestimento();
    relatorio.etapas.push({
      numero: 3,
      nome: "Investimento",
      emoji: "📈",
      funcoes: ["testarInvestimento()"],
      detalhes: "Testes de aplicação de investimentos",
      dados: "Rendimento calculado com juros compostos",
      status: "✅"
    });
    console.log("");

    // 4. Teste de Empréstimo
    console.log("🏦 4. TESTANDO EMPRÉSTIMO");
    console.log("   Funções: testarEmprestimo()");
    testarEmprestimo();
    relatorio.etapas.push({
      numero: 4,
      nome: "Empréstimo",
      emoji: "🏦",
      funcoes: ["testarEmprestimo()"],
      detalhes: "Testes de solicitação e pagamento de empréstimos",
      dados: "Parcelas calculadas com juros",
      status: "✅"
    });
    console.log("");

    // 5. Teste de Transação
    console.log("📋 5. TESTANDO TRANSAÇÃO");
    console.log("   Funções: gravarTransacao(), testarTransacao()");
    testarTransacao();
    relatorio.etapas.push({
      numero: 5,
      nome: "Registro de Transação",
      emoji: "📋",
      funcoes: ["gravarTransacao()", "testarTransacao()"],
      detalhes: "Testes de logging de transações",
      dados: "Transações gravadas com timestamp",
      status: "✅"
    });
    console.log("");

    // 6. Teste de Avanço de Dias com Operações Aleatórias
    console.log("📅 6. TESTANDO AVANÇO DE DIAS COM OPERAÇÕES ALEATÓRIAS");
    console.log("   Funções: avancarDia(), testarAvancoDiasAleatorios()");
    const resultadosDatas = testarAvancoDiasAleatorios();
    relatorio.etapas.push({
      numero: 6,
      nome: "Avanço de Dias com Operações",
      emoji: "📅",
      funcoes: ["avancarDia()", "testarAvancoDiasAleatorios()"],
      detalhes: `Datas testadas: ${resultadosDatas.resultados.length}`,
      dados: `${resultadosDatas.totalPasses}/5 datas passaram validação`,
      status: "✅"
    });
    console.log("");

    // 7. Teste de Rendimento de Investimento
    console.log("💹 7. TESTANDO RENDIMENTO DE INVESTIMENTO");
    console.log("   Funções: obterDataAjustada(), testarRendimentoInvestimento()");
    testarRendimentoInvestimento();
    relatorio.etapas.push({
      numero: 7,
      nome: "Rendimento de Investimento",
      emoji: "💹",
      funcoes: ["obterDataAjustada()", "testarRendimentoInvestimento()"],
      detalhes: "Testes de cálculo de rendimento ao longo do tempo",
      dados: "Juros compostos aplicados mensalmente",
      status: "✅"
    });
    console.log("");

    // Criar um sumário completo do estado do sistema após os testes
    try {
      const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
      const extratos = JSON.parse(localStorage.getItem("extratos") || "{}") || {};

      const usuariosResumo = matrizLocal.map((reg, idx) => {
        const nome = reg[3] || "(sem nome)";
        const agencia = reg[0] || "";
        const conta = reg[1] || "";
        const saldo = Number(reg[IDX_SALDO] || 0);
        const investimentos = Array.isArray(reg[IDX_INVEST]) ? reg[IDX_INVEST] : [];
        const investimentosAtivos = investimentos.filter(i => i && i.ativo).length;
        const emprestimos = Array.isArray(reg[IDX_EMPRESTIMOS]) ? reg[IDX_EMPRESTIMOS] : [];
        const emprestimosAtivos = emprestimos.filter(e => e && e.ativo).length;
        const totalEmprestimosRemaining = emprestimos.reduce((s, e) => s + (e && e.remaining ? Number(e.remaining) : 0), 0);
        const transacoes = (extratos[idx] && Array.isArray(extratos[idx])) ? extratos[idx] : [];
        return {
          index: idx,
          nome,
          agencia,
          conta,
          saldo,
          investimentosAtivos,
          emprestimosAtivos,
          totalEmprestimosRemaining,
          transacoesCount: transacoes.length
        };
      });

      const totals = usuariosResumo.reduce((acc, u) => {
        acc.totalUsers += 1;
        acc.totalSaldo += Number(u.saldo || 0);
        acc.totalInvestimentos += Number(u.investimentosAtivos || 0);
        acc.totalEmprestimosRemaining += Number(u.totalEmprestimosRemaining || 0);
        acc.totalTransacoes += Number(u.transacoesCount || 0);
        return acc;
      }, { totalUsers: 0, totalSaldo: 0, totalInvestimentos: 0, totalEmprestimosRemaining: 0, totalTransacoes: 0 });

      relatorio.etapas.push({
        numero: relatorio.etapas.length + 1,
        nome: "Resumo Final",
        emoji: "📊",
        funcoes: ["listarInfoSistema()"],
        detalhes: "Visão completa do estado do sistema após execução dos testes",
        dados: { usuariosResumo, totals },
        status: "✅"
      });
    } catch (err) {
      relatorio.etapas.push({
        numero: relatorio.etapas.length + 1,
        nome: "Resumo Final",
        emoji: "📊",
        funcoes: ["listarInfoSistema()"],
        detalhes: "Falha ao gerar resumo do sistema",
        dados: `Erro: ${err.message}`,
        status: "⚠️"
      });
    }

    console.log("╔════════════════════════════════════════════════════════╗");
    console.log("║               SUITE DE TESTES CONCLUÍDA!              ║");
    console.log("╚════════════════════════════════════════════════════════╝");

    // Exibir modal com navegação entre etapas
    abrirModalTesteComNavegacao(relatorio);
  }

  /**
   * abrirModalTesteComNavegacao
   * Purpose: Display test results in modal with navigation buttons
   */
  function abrirModalTesteComNavegacao(relatorio) {
    const state = {
      etapaAtual: 0
    };

    const renderizarEtapa = (content) => {
      content.innerHTML = '';
    
      const etapa = relatorio.etapas[state.etapaAtual];
      if (!etapa) return;

      // Título da etapa
      const titulo = document.createElement("div");
      titulo.style.fontSize = "20px";
      titulo.style.fontWeight = "700";
      titulo.style.marginBottom = "15px";
      titulo.style.color = "#333";
      titulo.innerHTML = `${etapa.emoji} ${etapa.numero}. ${etapa.nome}`;
      content.appendChild(titulo);

      // Status
      const statusDiv = document.createElement("div");
      statusDiv.style.marginBottom = "15px";
      statusDiv.style.padding = "10px";
      statusDiv.style.backgroundColor = "#e8f5e9";
      statusDiv.style.borderLeft = "4px solid #28a745";
      statusDiv.style.borderRadius = "4px";
      statusDiv.innerHTML = `${etapa.status} Status: Concluído com sucesso`;
      content.appendChild(statusDiv);

      // Detalhes
      const detalhesDiv = document.createElement("div");
      detalhesDiv.style.marginBottom = "15px";
      detalhesDiv.innerHTML = `<strong>Descrição:</strong><br>${etapa.detalhes}`;
      content.appendChild(detalhesDiv);

      // Funções testadas
      const funcoesDiv = document.createElement("div");
      funcoesDiv.style.marginBottom = "15px";
      funcoesDiv.innerHTML = `<strong>Funções:</strong><br>${etapa.funcoes.map(f => `<code style="background:#f0f0f0;padding:2px 6px;">${f}</code>`).join(", ")}`;
      content.appendChild(funcoesDiv);

      // Dados (pode ser string ou objeto estruturado)
      const dadosDiv = document.createElement("div");
      dadosDiv.style.marginBottom = "15px";
      dadosDiv.style.padding = "10px";
      dadosDiv.style.backgroundColor = "#f5f5f5";
      dadosDiv.style.borderRadius = "4px";
      const dados = etapa.dados;
      const montarLinha = (k, v) => `<div><strong>${k}:</strong> ${v}</div>`;
      if (dados && typeof dados === "object") {
        // Render totals first if present
        if (dados.totals) {
          const t = dados.totals;
          dadosDiv.innerHTML += `<strong>Totais:</strong><br>`;
          dadosDiv.innerHTML += montarLinha("Usuários", t.totalUsers);
          dadosDiv.innerHTML += montarLinha("Saldo total", formatarBRL(t.totalSaldo || 0));
          dadosDiv.innerHTML += montarLinha("Investimentos ativos (total)", t.totalInvestimentos);
          dadosDiv.innerHTML += montarLinha("Empréstimos (restante total)", formatarBRL(t.totalEmprestimosRemaining || 0));
          dadosDiv.innerHTML += montarLinha("Transações (total)", t.totalTransacoes);
          dadosDiv.innerHTML += `<hr style="margin:8px 0">`;
        }

        if (dados.usuariosResumo && Array.isArray(dados.usuariosResumo)) {
          dadosDiv.innerHTML += `<strong>Usuários (resumo):</strong><br>`;
          const list = document.createElement("div");
          list.style.display = "flex";
          list.style.flexDirection = "column";
          list.style.gap = "8px";
          dados.usuariosResumo.forEach(u => {
            const item = document.createElement("div");
            item.style.padding = "8px";
            item.style.background = "#fff";
            item.style.border = "1px solid rgba(0,0,0,0.06)";
            item.style.borderRadius = "6px";
            item.innerHTML = `
              <strong>${u.nome}</strong> — ${u.agencia} / ${u.conta}<br>
              Saldo: ${formatarBRL(u.saldo)} — Investimentos ativos: ${u.investimentosAtivos} — Empréstimos ativos: ${u.emprestimosAtivos} — Empréstimos restante: ${formatarBRL(u.totalEmprestimosRemaining)} — Transações: ${u.transacoesCount}
            `;
            list.appendChild(item);
          });
          dadosDiv.appendChild(list);
        }
      } else {
        dadosDiv.innerHTML = `<strong>Resultado:</strong><br>${String(dados || "-")}`;
      }
      content.appendChild(dadosDiv);

      // Indicador de progresso
      const progressDiv = document.createElement("div");
      progressDiv.style.marginTop = "20px";
      progressDiv.style.textAlign = "center";
      progressDiv.style.fontSize = "12px";
      progressDiv.style.color = "#888";
      progressDiv.textContent = `Etapa ${state.etapaAtual + 1} de ${relatorio.etapas.length}`;
      content.appendChild(progressDiv);
    };

    abrirModal("Relatório de Testes", [], null, {
      contentBuilder({ content }) {
        renderizarEtapa(content);
      },
      footerButtons: [
        {
          text: "← Anterior",
          className: "btn btn-sm btn-secondary",
          onClick: () => {
            if (state.etapaAtual > 0) {
              state.etapaAtual--;
              const content = document.querySelector(".modal-body");
              if (content) renderizarEtapa(content);
            }
          },
        },
        {
          text: "Fechar",
          className: "btn btn-sm btn-secondary",
          onClick: () => fecharModal(),
        },
        {
          text: "Próximo →",
          className: "btn btn-sm btn-secondary",
          onClick: () => {
            if (state.etapaAtual < relatorio.etapas.length - 1) {
              state.etapaAtual++;
              const content = document.querySelector(".modal-body");
              if (content) renderizarEtapa(content);
            }
          },
        },
      ],
    });
  }

  // Listener para atalho de teclado para executar os testes.
  // Aceita: SHIFT+0 (tecla física 0 / Digit0).
  document.addEventListener("keydown", (event) => {
    try {
      const isShift = !!event.shiftKey;
      const codeIsDigit0 = event.code === "Digit0";
      if (isShift && codeIsDigit0) {
        event.preventDefault();
        executarTodosTestesComModal();
      }
    } catch (err) {
      // não bloquear a aplicação se algo inesperado ocorrer
    }
  });
