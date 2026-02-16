// ================= ELEMENTOS =================
const form = document.getElementById('valeForm');

const step1 = document.getElementById('step1');
const step2 = document.getElementById('step2');

const valorLibre = document.getElementById('valorLibre');
const valorFinal = document.getElementById('valorFinal');
const valorSpan = document.getElementById('valorEscolhido');

const toast = document.getElementById('toast');
const loadingOverlay = document.getElementById('loadingOverlay');
const successOverlay = document.getElementById('successOverlay');

const erros = document.querySelectorAll('.erro');

let qr;

// 🔗 URL DO GOOGLE APPS SCRIPT
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzWjZSvDQmlefcC0H9nLtAvYkx7xxq3AAL-kqwUrWcxYhSxt58fx6u_P_gc1NvPkrA/exec";

// ================= UTIL =================
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function erro(index, msg) {
  erros[index].textContent = msg;
}

function limparErros() {
  erros.forEach(e => e.textContent = '');
}

// ================= VALOR (ÚNICO CAMPO) =================
valorLibre.addEventListener('input', () => {
  valorLibre.value = valorLibre.value.replace(/\D/g, '');
});

// ================= TELEFONE =================
document.getElementById('whatsapp').addEventListener('input', e => {
  e.target.value = e.target.value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
});

// ================= CONTINUAR AO PAGAMENTO =================
document.getElementById('btnContinuar').addEventListener('click', () => {
  limparErros();

  // Nome
  if (!form.nome.value.trim()) {
    erro(0, "Campo obligatorio");
    return;
  }

  // Telefone
  if (!form.whatsapp.value.trim()) {
    erro(1, "Campo obligatorio");
    return;
  }

  // Email
  const email = form.email.value.trim();
  if (!email) {
    erro(2, "Campo obligatorio");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    erro(2, "Correo inválido");
    return;
  }

  // Valor (VALIDAÇÃO REAL)
  const valorDigitado = valorLibre.value.replace(/\D/g, '');
  if (!valorDigitado || Number(valorDigitado) <= 0) {
    erro(3, "Introduce un valor válido");
    return;
  }

  const valorUsado = Number(valorDigitado);
  valorFinal.value = valorUsado;
  valorSpan.textContent = valorUsado;

  // QR Code
  document.getElementById('qrcode').innerHTML = '';
  qr = new QRCode(document.getElementById('qrcode'), {
    text: `VALE REGALO €${valorUsado}`,
    width: 180,
    height: 180
  });

  step1.style.display = 'none';
  step2.style.display = 'block';
});

// ================= COPIAR DADOS =================
function copiarPix() {
  navigator.clipboard.writeText(
`IBAN: ES12 1234 5678 9012 3456 7890
Beneficiario: ECI Ileapaindegia
Concepto: VALE REGALO`
  ).then(() => showToast('Datos copiados'));
}

// ================= ENVIO DO FORM =================
form.addEventListener('submit', e => {
  e.preventDefault();

  const file = document.getElementById('comprovante').files[0];
  if (!file) {
    showToast('Adjunta el comprobante');
    return;
  }

  loadingOverlay.style.display = 'flex';

  const reader = new FileReader();
  reader.onload = () => {
    fetch(SCRIPT_URL, {
      method: 'POST',
      body: JSON.stringify({
        nome: form.nome.value,
        whatsapp: form.whatsapp.value,
        email: form.email.value,
        valor: valorFinal.value,
        arquivoBase64: reader.result,
        nomeArquivo: file.name,
        tipoArquivo: file.type
      })
    })
      .then(r => r.json())
      .then(() => {
        loadingOverlay.style.display = 'none';
        successOverlay.style.display = 'flex';
        form.reset();
        step2.style.display = 'none';
        step1.style.display = 'block';
      })
      .catch(() => {
        loadingOverlay.style.display = 'none';
        showToast('Error de conexión');
      });
  };

  reader.readAsDataURL(file);
});

// ================= FECHAR SUCCESS =================
function fecharSucesso() {
  successOverlay.style.display = 'none';
}
