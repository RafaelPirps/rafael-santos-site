// app.js - Lógica da aplicação
import { firebaseConfig } from './config.js';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, query, where, getDocs } from 'firebase/firestore';

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Estado do usuário
let currentUser = null;

// Monitorar mudanças de autenticação
onAuthStateChanged(auth, (user) => {
  currentUser = user;
  if (user) {
    document.getElementById('user-display').innerText = `Olá, ${user.email}`;
    document.getElementById('user-display').style.display = 'inline';
    document.getElementById('btn-login-trigger').style.display = 'none';
    document.getElementById('btn-logout').style.display = 'inline';
    document.getElementById('comment-form-area').style.display = 'block';
  } else {
    document.getElementById('user-display').style.display = 'none';
    document.getElementById('btn-login-trigger').style.display = 'inline';
    document.getElementById('btn-logout').style.display = 'none';
    document.getElementById('comment-form-area').style.display = 'none';
  }
});

// Função de Signup
window.signup = async (email, password) => {
  try {
    await createUserWithEmailAndPassword(auth, email, password);
    alert('✅ Conta criada com sucesso!');
    toggleModal('login-modal');
  } catch (error) {
    alert('   Erro: ' + error.message);
  }
};

// Função de Login
window.login = async (email, password) => {
  try {
    await signInWithEmailAndPassword(auth, email, password);
    alert('✅ Bem-vindo!');
    toggleModal('login-modal');
  } catch (error) {
    alert('❌ Erro: ' + error.message);
  }
};

// Função de Logout
window.logout = async () => {
  await signOut(auth);
  alert('✅ Desconectado');
};

// Abrir/Fechar Modal
window.toggleModal = (id) => {
  const m = document.getElementById(id);
  m.style.display = m.style.display === 'flex' ? 'none' : 'flex';
};

// Postar Comentário
window.postComment = async () => {
  if (!currentUser) {
    alert('Faça login para comentar');
    return;
  }
  
  const text = document.getElementById('comment-text').value;
  const stars = document.getElementById('star-input').dataset.stars || 5;
  
  if (!text) {
    alert('Digite um comentário');
    return;
  }
  
  try {
    await addDoc(collection(db, 'comments'), {
      user: currentUser.email,
      text: text,
      stars: parseInt(stars),
      date: new Date().toLocaleDateString('pt-BR'),
      userId: currentUser.uid
    });
    
    document.getElementById('comment-text').value = '';
    alert('✅ Comentário publicado!');
    loadComments();
  } catch (error) {
    alert('❌ Erro: ' + error.message);
  }
};

// Definir número de estrelas
window.setStars = (num) => {
  document.getElementById('star-input').dataset.stars = num;
  document.getElementById('star-input').innerHTML = '★'.repeat(num) + '☆'.repeat(5 - num);
};

// Carregar Comentários
window.loadComments = async () => {
  const list = document.getElementById('comments-list');
  try {
    const q = query(collection(db, 'comments'));
    const querySnapshot = await getDocs(q);
    
    list.innerHTML = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return `
        <div class="comment-box">
          <div class="stars">${'★'.repeat(data.stars)}</div>
          <strong>${data.user}</strong> <small>- ${data.date}</small>
          <p style="margin-top:10px; color:#ccc">${data.text}</p>
        </div>
      `;
    }).join('');
  } catch (error) {
    console.error('Erro ao carregar comentários:', error);
  }
};

// Carregar comentários ao iniciar
loadComments();

// Relógio
function updateClock() {
  const options = { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit' };
  document.getElementById('clock').innerText = new Date().toLocaleTimeString('pt-BR', options);
}
setInterval(updateClock, 1000);
updateClock();

// Contador de Visitantes
let v = localStorage.getItem('visitor_count') || 0;
v = parseInt(v) + 1;
localStorage.setItem('visitor_count', v);
document.getElementById('v-count').innerText = v.toString().padStart(4, '0');