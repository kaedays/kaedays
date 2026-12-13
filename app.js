
import { supabase } from './supabase.js'

const root = document.createElement('section')
root.id = 'app'
root.innerHTML = `
  <style>
    #app {
      max-width: 520px;
      margin: 40px auto;
      padding: 24px;
      color: #61405F;
      font-family: "Yu Gothic", "游ゴシック", sans-serif;
    }
    #app input, #app button {
      box-sizing: border-box;
      width: 100%;
      padding: 12px;
      margin: 8px 0;
      border: 1px solid #d8cbd6;
      border-radius: 8px;
      font: inherit;
    }
    #app button {
      background: #61405F;
      color: white;
      cursor: pointer;
    }
    #app button.secondary {
      background: #eee8ed;
      color: #61405F;
    }
    #app .message {
      min-height: 1.5em;
      line-height: 1.6;
    }
  </style>

  <div id="auth-area">
    <h2>ログイン</h2>
    <p>自分だけの日記帳へ。</p>
    <form id="login-form">
      <input id="email" type="email" placeholder="メールアドレス" required>
      <input id="password" type="password" placeholder="パスワード" required>
      <button type="submit">ログイン</button>
    </form>
    <button id="signup-button" class="secondary" type="button">新規登録</button>
    <p id="message" class="message" aria-live="polite"></p>
  </div>

  <div id="user-area" hidden>
    <p id="user-email"></p>
    <h2>おかえりなさい！</h2>
    <p>ログインできました。</p>
    <button id="logout-button" type="button">ログアウト</button>
  </div>
`

document.body.appendChild(root)

const authArea = document.querySelector('#auth-area')
const userArea = document.querySelector('#user-area')
const message = document.querySelector('#message')

function showMessage(text) {
  message.textContent = text
}

async function updateScreen(session) {
  if (session) {
    authArea.hidden = true
    userArea.hidden = false
    document.querySelector('#user-email').textContent =
      session.user.email
  } else {
    authArea.hidden = false
    userArea.hidden = true
  }
}

document.querySelector('#login-form').addEventListener('submit', async (event) => {
  event.preventDefault()
  showMessage('ログインしています...')

  const email = document.querySelector('#email').value
  const password = document.querySelector('#password').value

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) {
    showMessage('ログインできませんでした：' + error.message)
  } else {
    showMessage('')
  }
})

document.querySelector('#signup-button').addEventListener('click', async () => {
  showMessage('登録しています...')

  const email = document.querySelector('#email').value
  const password = document.querySelector('#password').value

  if (!email || !password) {
    showMessage('メールアドレスとパスワードを入力してください。')
    return
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: window.location.href
    }
  })

  if (error) {
    showMessage('登録できませんでした：' + error.message)
  } else {
    showMessage('確認メールを送信しました。メール内のリンクを開いて登録を完了してください。')
  }
})

document.querySelector('#logout-button').addEventListener('click', async () => {
  const { error } = await supabase.auth.signOut()
  if (error) {
    alert('ログアウトできませんでした：' + error.message)
  }
})

supabase.auth.onAuthStateChange((_event, session) => {
  updateScreen(session)
})

const { data: { session } } = await supabase.auth.getSession()
await updateScreen(session)
