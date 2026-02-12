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
        const div = document.createElement('div');
        div.style.whiteSpace = 'pre-wrap';
        div.style.textAlign = 'center';
        div.style.padding = '8px 0';
        div.textContent = message;
        content.appendChild(div);
      },
      footerButtons: [
        {
          text: 'OK',
          className: 'btn btn-primary',
          onClick: ({ modal }) => {
            try { if (typeof onClose === 'function') onClose(); } catch (e) {}
            fecharModal();
          }
        }
      ]
    });
  } catch (e) {
    // fallback para ambientes onde modal não funcione
    try { alert(message); if (typeof onClose === 'function') onClose(); } catch (er) {}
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
  if (validarEmail(email.value) == false) { modalCustom("E-mail inválido!", "Erro"); return; }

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
  ]);
  localStorage.setItem("matriz", JSON.stringify(matriz));
  modalCustom(
    "Cadastro realizado com sucesso!\nSua agência: " + agenciaFormatada + "\nSua conta: " + contaFormatada,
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
  if (localStorage.getItem("matriz")) matriz = JSON.parse(localStorage.getItem("matriz"));
  let agenciaInput = document.querySelector('input[name="agencia"]');
  let contaInput = document.querySelector('input[name="contacorrente"]');
  let senhaInput = document.querySelector('input[name="senha"]');
  if (agenciaInput && contaInput && senhaInput) {
    const agenciaFormatada = formatAgencia(agenciaInput.value.replace(/\D/g, ""));
    const contaFormatada = formatContaCorrente(contaInput.value.replace(/\D/g, ""));
    for (let i = 0; i < matriz.length; i++) {
      let registro = matriz[i];
      if (registro[0] === agenciaFormatada && registro[1] === contaFormatada && registro[2] === senhaInput.value) {
        localStorage.setItem("username", registro[3]);
        localStorage.setItem("agencia", registro[0]);
        localStorage.setItem("contacorrente", registro[1]);
        localStorage.setItem("email", registro[4]);
        localStorage.setItem("cpf", registro[5]);
        localStorage.setItem("senha", registro[2]);
        localStorage.setItem("saldo", registro[6] || 0);
        const emprestimosArr = registro[IDX_EMPRESTIMOS] || [];
        localStorage.setItem("emprestimos", JSON.stringify(emprestimosArr));
        const totalDev = (emprestimosArr || []).reduce((s, em) => s + (em.remaining || 0), 0);
        localStorage.setItem("emprestimo", totalDev);
        localStorage.setItem("userIndex", i);
        localStorage.setItem("encontrado", JSON.stringify(true));
        window.location.href = "../saldo/saldo.html";
        break;
      }
    }
    if (!JSON.parse(localStorage.getItem("encontrado") || 'false')) modalCustom("Dados incorretos. Verifique sua agência, conta ou senha.", "Erro");
  }
}

/**
 * logar
 * Purpose: Simple helper to redirect based on authentication flag stored in `localStorage.encontrado`.
 */
function logar() {
  if (JSON.parse(localStorage.getItem("encontrado") || 'false')) window.location.href = "../saldo/saldo.html";
  else window.location.href = "../login/login.html";
}

/**
 * sair
 * Purpose: Clear session-like keys from localStorage and redirect to the homepage.
 * Side effects: removes `username`, `agencia`, `contacorrente`, `saldo`, `email`, `cpf`, `senha`, `encontrado`.
 */
function sair() {
  ["username","agencia","contacorrente","saldo","email","cpf","senha","encontrado","userIndex","emprestimos","emprestimo"].forEach(k => localStorage.removeItem(k));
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
  const emprestimos = matrizLocal[userIndex][IDX_EMPRESTIMOS] || [];
  const totalEmprestimo = emprestimos.reduce((s, em) => s + (em.remaining || 0), 0);
  if (saldoConta) saldoConta.textContent = formatarBRL(saldo);
  if (saldoEmprestimo) saldoEmprestimo.textContent = formatarBRL(totalEmprestimo);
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
  if (agencia && elAgencia) elAgencia.textContent = "Ag.: " + formatAgencia(agencia.toString());
  if (contacorrente && elContaCorrente) elContaCorrente.textContent = "C/C.: " + formatContaCorrente(contacorrente.toString());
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
  if (!JSON.parse(localStorage.getItem("encontrado") || 'false')) return;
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
        const titleDiv = document.createElement('div');
        titleDiv.style.fontWeight = '700';
        titleDiv.style.marginBottom = '6px';
        titleDiv.textContent = `Empréstimo #${em.id}`;
        const detailDiv = document.createElement('div');
        detailDiv.style.fontSize = '14px';
        detailDiv.style.color = '#333';
        detailDiv.textContent = `Restante: ${formatarBRL(em.remaining)} — Parc.: ${em.parcelasPagas}/${em.meses}`;
        card.appendChild(titleDiv);
        card.appendChild(detailDiv);
        card.onclick = () => {
          // open detalhe modal for this loan (read latest from storage)
          // if the loan is already inactive/paid, open the paid modal instead
          try {
            const latest = (JSON.parse(localStorage.getItem("matriz")) || [])[userIndex] || [];
            const loan = (latest[IDX_EMPRESTIMOS] || []).find(l => l.id === em.id) || em;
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
        const r = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = k;
        r.appendChild(strong);
        r.appendChild(document.createTextNode(' ' + v));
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
        const parcelaText = document.createElement('div');
        parcelaText.textContent = `Parcela ${i}: ${formatarBRL(em.parcela)} ${paid ? "(Paga)" : ""}`;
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
          const loan = (latest[IDX_EMPRESTIMOS] || []).find(l => l.id === emprestimoId);
          if (!loan) { modalCustom("Empréstimo não encontrado.", "Erro"); return; }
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
        const r = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = k;
        r.appendChild(strong);
        r.appendChild(document.createTextNode(' ' + v));
        info.appendChild(r);
      });
      const paidNote = document.createElement('div');
      paidNote.style.marginTop = '12px';
      paidNote.style.color = 'green';
      paidNote.style.fontWeight = '700';
      paidNote.textContent = 'Este empréstimo foi quitado.';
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
        const parcelaText = document.createElement('div');
        parcelaText.textContent = `Parcela ${i}: ${formatarBRL(em.parcela)} ${paid ? "(Paga)" : ""}`;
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

// abrirDeposito (atualizado para usar abrirModal/footerButtons)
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
                let matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
                matrizLocal[userIndex] = matrizLocal[userIndex] || [];
                matrizLocal[userIndex][IDX_SALDO] = Number(matrizLocal[userIndex][IDX_SALDO] || 0) + Number(valor);
                localStorage.setItem("matriz", JSON.stringify(matrizLocal));
                salvarSaldoUsuario(userIndex);
                atualizarSaldoNaPagina();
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

// abrirSaque (atualizado para usar abrirModal/footerButtons)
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
                let matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
                matrizLocal[userIndex] = matrizLocal[userIndex] || [];
                const saldoAtual = Number(matrizLocal[userIndex][IDX_SALDO] || 0);
                if (saldoAtual >= Number(valor)) {
                  matrizLocal[userIndex][IDX_SALDO] = saldoAtual - Number(valor);
                  localStorage.setItem("matriz", JSON.stringify(matrizLocal));
                  salvarSaldoUsuario(userIndex);
                  atualizarSaldoNaPagina();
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

// abrirTransferencia (atualizado para usar abrirModal/footerButtons e formatação dos inputs)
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
                let matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
                matrizLocal[userIndex] = matrizLocal[userIndex] || [];
                const saldoAtual = Number(matrizLocal[userIndex][IDX_SALDO] || 0);
                if (saldoAtual >= Number(valor)) {
                  const destinatario = matrizLocal.find(
                    (u) =>
                      u[0].toString() === agenciaDestino &&
                      u[1].toString() === contaDestino
                  );
                  if (destinatario) {
                    matrizLocal[userIndex][IDX_SALDO] = saldoAtual - Number(valor);
                    destinatario[IDX_SALDO] = Number(destinatario[IDX_SALDO] || 0) + Number(valor);
                    localStorage.setItem("matriz", JSON.stringify(matrizLocal));
                    salvarSaldoUsuario(userIndex);
                    atualizarSaldoNaPagina();
                    fecharModal();
                    modalCustom("Transferência realizada com sucesso!", "Sucesso");
                  } else {
                    modalCustom("Conta de destino não encontrada!", "Erro");
                  }
                } else {
                  modalCustom("Saldo insuficiente!", "Erro");
                }
              }
            } else {
              modalCustom("Preencha corretamente agência (0000-0), conta (00000-0) e valor.", "Aviso");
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

// Fechar o modal (recriado) — necessário para chamadas anteriores
function fecharModal() {
	// remove apenas o primeiro modal-bg encontrado
	const m = document.querySelector(".modal-bg");
  if (m) {
    // remove attached esc handler if any
    try { if (m._escHandler) document.removeEventListener('keydown', m._escHandler); } catch (e) {}
    m.remove();
  }
}

// Recria abrirEmprestimo (botão da UI espera essa função)
function abrirEmprestimo(e) {
  if (e && e.preventDefault) e.preventDefault();
  const taxaJuros = 0.02; // 2% ao mês

  // abre modal com campos e botões no footer (usa a API nova)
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
            const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
            matrizLocal[userIndex] = matrizLocal[userIndex] || [];
            matrizLocal[userIndex][IDX_SALDO] = matrizLocal[userIndex][IDX_SALDO] || 0;
            matrizLocal[userIndex][IDX_EMPRESTIMOS] = matrizLocal[userIndex][IDX_EMPRESTIMOS] || [];

            const i = taxaJuros;
            const parcelaRaw = (valorEmprestimo * i) / (1 - Math.pow(1 + i, -meses));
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
              criadoEm: new Date().toISOString(),
            };

            matrizLocal[userIndex][IDX_SALDO] += valorEmprestimo;
            matrizLocal[userIndex][IDX_EMPRESTIMOS].push(novoEmprestimo);
            localStorage.setItem("matriz", JSON.stringify(matrizLocal));
            salvarSaldoUsuario(userIndex);
            atualizarSaldoNaPagina();

            // fecha modal atual e abre um resumo limpo (mesmo visual)
            fecharModal();
            abrirModal(
              "Resumo do Empréstimo",
              [],
              null,
              {
                contentBuilder({ content }) {
                  const resumo = document.createElement("div");
                  const rows = [
                    ["Valor:", formatarBRL(novoEmprestimo.principal)],
                    ["Prazo:", `${novoEmprestimo.meses} meses`],
                    ["Parcela:", formatarBRL(novoEmprestimo.parcela)],
                    ["Total a pagar:", formatarBRL(novoEmprestimo.totalPago)],
                    ["Juros totais:", formatarBRL(novoEmprestimo.totalJuros)],
                  ];
                  rows.forEach(([k,v]) => {
                    const p = document.createElement('p');
                    const strong = document.createElement('strong');
                    strong.textContent = k;
                    p.appendChild(strong);
                    p.appendChild(document.createTextNode(' ' + v));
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
                      // reusar histórico modal
                      abrirHistoricoEmprestimo();
                    },
                  },
                  {
                    text: "Fechar",
                    className: "btn btn-secondary",
                    onClick: () => fecharModal(),
                  },
                ],
              }
            );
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

  // Add a live preview area below inputs showing juros, parcelas, valor da parcela e total
  try {
    const body = handle.modal && handle.modal.querySelector && handle.modal.querySelector('.modal-body');
    if (body) {
      const preview = document.createElement('div');
      preview.style.marginTop = '12px';
      preview.style.padding = '10px';
      preview.style.borderTop = '1px dashed rgba(0,0,0,0.06)';
      preview.style.width = '100%';
      preview.id = 'emprestimo-preview';
      body.appendChild(preview);

      const updatePreview = () => {
        const valStr = (handle.inputs && handle.inputs[0] && handle.inputs[0].value) || '';
        const mesesStr = (handle.inputs && handle.inputs[1] && handle.inputs[1].value) || '';
        const valorEmprestimo = parseFloat(valStr) || 0;
        const meses = parseInt(mesesStr, 10) || 0;
        const i = taxaJuros; // use same taxa

        if (valorEmprestimo > 0 && meses > 0) {
          const parcela = (valorEmprestimo * i) / (1 - Math.pow(1 + i, -meses));
          const totalPago = parcela * meses;
          const totalJuros = totalPago - valorEmprestimo;
          // build preview content via DOM
          while (preview.firstChild) preview.removeChild(preview.firstChild);
          const title = document.createElement('div');
          title.style.fontWeight = '700';
          title.style.marginBottom = '6px';
          title.textContent = 'Pré-visualização do Empréstimo';
          preview.appendChild(title);
          const rows = [
            ['Juros mensais:', `${(i * 100).toFixed(2)}%`],
            ['Número de parcelas:', `${meses}`],
            ['Valor da parcela:', formatarBRL(parcela)],
            ['Valor total a pagar:', formatarBRL(totalPago)],
            ['Juros totais:', formatarBRL(totalJuros)],
          ];
          rows.forEach(([k, v]) => {
            const d = document.createElement('div');
            const label = document.createTextNode(k + ' ');
            const strong = document.createElement('strong');
            strong.textContent = v;
            d.appendChild(label);
            d.appendChild(strong);
            preview.appendChild(d);
          });
        } else {
          while (preview.firstChild) preview.removeChild(preview.firstChild);
          const note = document.createElement('div');
          note.style.opacity = '.8';
          note.textContent = 'Preencha valor e prazo para ver a pré-visualização dos juros e parcelas.';
          preview.appendChild(note);
        }
      };

      // Attach listeners to inputs
      try { if (handle.inputs && handle.inputs[0]) handle.inputs[0].addEventListener('input', updatePreview); } catch(e){}
      try { if (handle.inputs && handle.inputs[1]) handle.inputs[1].addEventListener('input', updatePreview); } catch(e){}
      // initial preview
      updatePreview();
    }
  } catch (e) {
    // silent
  }

  return handle;
}

// Adicionado: injetar estilos dos modais (fallback inline para garantir comportamento imediato)
(function injectModalStyles() {
	// evita múltiplas injeções
	if (document.getElementById("app-modal-styles")) return;
	const css = `
/* modal base */
.modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:20px;z-index:9999}
.modal-content{background:#fff;color:#111;max-width:760px;width:100%;border-radius:10px;padding:28px;box-shadow:0 10px 30px rgba(0,0,0,.3);box-sizing:border-box;overflow:hidden}
.modal-content h2{margin:0 0 18px 0;text-align:center;font-size:28px}
.modal-content .lista-parcelas{max-height:55vh;overflow:auto;padding-right:8px}
.modal-btns,.modal-footer{display:flex;gap:10px;justify-content:flex-end;margin-top:16px}
.modal-btns button,.modal-footer button{padding:10px 16px;border-radius:8px;border:none;cursor:pointer;font-weight:600}
.btn{padding:8px 14px;border-radius:8px;border:none;cursor:pointer}
.btn-primary{background:#8a2be2;color:#fff}
.btn-secondary{background:#6c757d;color:#fff}
.btn-danger{background:#a94442;color:#fff}
.btn-success{background:#28a745;color:#fff}
.parcela-item{display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(0,0,0,.04)}
.emprestimo-card{background:rgba(255,255,255,.9);border-radius:8px}
`;
	const style = document.createElement("style");
	style.id = "app-modal-styles";
	style.appendChild(document.createTextNode(css));
	(document.head || document.documentElement).appendChild(style);

	// opcional: cria também um link a um arquivo CSS relativo (se existir)
	try {
		const href = "/css/modal.css";
		if (!document.querySelector(`link[href="${href}"]`)) {
			const l = document.createElement("link");
			l.rel = "stylesheet";
			l.href = href;
			document.head.appendChild(l);
		}
	} catch (e) {
		/* ignore */
	}
})();

// Função para exibir foto de perfil na página
function atualizarFotoPerfilNaPagina() {
	// aceita ambos ids para compatibilidade (perfil antigo e novo)
	const fotoPerfilImg =
		document.getElementById("fotoPerfil") ||
		document.getElementById("fotoPerfilSaldo");

	// tenta obter foto diretamente da matriz do usuário (preferência)
	let foto = null;
  const userIndex = parseInt(localStorage.getItem("userIndex"), 10);
	if (!isNaN(userIndex)) {
		const matrizLocal = JSON.parse(localStorage.getItem("matriz")) || [];
		if (matrizLocal[userIndex] && matrizLocal[userIndex][IDX_FOTO]) {
			foto = matrizLocal[userIndex][IDX_FOTO];
		}
	}

	// fallback para localStorage caso não exista na matriz
	if (!foto) {
		foto = localStorage.getItem("fotoPerfil") || null;
	}

	// Placeholder SVG (data URI) usado quando não há foto
	const placeholder =
		'data:image/svg+xml;utf8,' +
		encodeURIComponent(
			'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">' +
				'<rect width="100%" height="100%" fill="%23e6eef0"/>' +
				'<circle cx="60" cy="44" r="24" fill="%23cfd8dc"/>' +
				'<rect x="18" y="78" width="84" height="18" rx="9" fill="%23cfd8dc"/>' +
				"</svg>"
		);

	if (fotoPerfilImg) {
		if (foto) {
			// evita reatribuição desnecessária
			if (fotoPerfilImg.src !== foto) fotoPerfilImg.src = foto;
		} else {
			if (fotoPerfilImg.src !== placeholder) fotoPerfilImg.src = placeholder;
		}
	}
}
