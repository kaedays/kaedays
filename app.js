
import { supabase } from './supabase.js'

const root = document.createElement('section')
root.id = 'app'

root.innerHTML = `
  <style>
    #app {
      max-width: 600px;
      margin: 40px auto;
      padding: 24px;
      color: #61405F;
      font-family: "Yu Gothic", "游ゴシック", sans-serif;
    }
    #app input, #app textarea, #app button {
      box-sizing: border-box;
      width: 100%;
      padding: 12px;
      margin: 8px 0;
      border: 1px solid #d8cbd6;
      border-radius: 8px;
      font: inherit;
    }
    #app textarea {
      min-height: 150px;
      resize: vertical;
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
    #app button.delete {
      background: #9b5555;
    }
    #app .message {
      min-height: 1.5em;
      line-height: 1.6;
    }
    #app .entry {
      border-top: 1px solid #d8cbd6;
      padding: 20px 0;
      margin-top: 20px;
    }
    #app .entry-date {
      font-size: 13px;
      color: #88758a;
    }
    #app .entry-body {
      white-space: pre-wrap;
      line-height: 1.8;
      overflow-wrap: anywhere;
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
    <button id="logout-button" class="secondary" type="button">ログアウト</button>

    <h2>日記を書く</h2>
    <form id="diary-form">
      <label for="entry-date">日付</label>
      <input id="entry-date" type="date" required>

      <label for="entry-title">タイトル</label>
      <input id="entry-title" type="text" placeholder="今日のできごと" required>

      <label for="entry-body">本文</label>
      <textarea id="entry-body" placeholder="今日のことを書いてみましょう。" required></textarea>

      <button id="save-button" type="submit">日記を保存する</button>
      <button id="cancel-edit" class="secondary" type="button" hidden>編集をキャンセル</button>
    </form>

    <p id="diary-message" class="message" aria-live="polite"></p>

    <h2>日記一覧</h2>
    <div id="entry-list">日記を読み込んでいます...</div>
  </div>
`

document.body.appendChild(root)

const authArea = document.querySelector('#auth-area')
const userArea = document.querySelector('#user-area')
const message = document.querySelector('#message')
const diaryMessage = document.querySelector('#diary-message')
const diaryForm = document.querySelector('#diary-form')
const entryList = document.querySelector('#entry-list')

let currentUser = null
let editingId = null

function showMessage(text) {
  message.textContent = text
}

function showDiaryMessage(text) {
  diaryMessage.textContent = text
}

function todayString() {
  const today = new Date()
  const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  )
  return localDate.toISOString().slice(0, 10)
}

function resetDiaryForm() {
  editingId = null
  diaryForm.reset()
  document.querySelector('#entry-date').value = todayString()
  document.querySelector('#save-button').textContent = '日記を保存する'
  document.querySelector('#cancel-edit').hidden = true
  showDiaryMessage('')
}

async function loadEntries() {
  entryList.textContent = '日記を読み込んでいます...'

  const { data, error } = await supabase
    .from('diary_entries')
    .select('id, entry_date, title, body')
    .eq('user_id', currentUser.id)
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    entryList.textContent = '日記を読み込めませんでした：' + error.message
    return
  }

  entryList.replaceChildren()

  if (!data || data.length === 0) {
    entryList.textContent = 'まだ日記がありません。最初の日記を書いてみましょう。'
    return
  }

  data.forEach((entry) => {
    const article = document.createElement('article')
    article.className = 'entry'

    const date = document.createElement('p')
    date.className = 'entry-date'
    date.textContent = entry.entry_date

    const title = document.createElement('h3')
    title.textContent = entry.title

    const body = document.createElement('p')
    body.className = 'entry-body'
    body.textContent = entry.body

    const editButton = document.createElement('button')
    editButton.className = 'secondary'
    editButton.textContent = '編集'
    editButton.addEventListener('click', () => {
      editingId = entry.id
      document.querySelector('#entry-date').value = entry.entry_date
      document.querySelector('#entry-title').value = entry.title
      document.querySelector('#entry-body').value = entry.body
      document.querySelector('#save-button').textContent = '変更を保存する'
      document.querySelector('#cancel-edit').hidden = false
      showDiaryMessage('日記を編集中です。')
      diaryForm.scrollIntoView({ behavior: 'smooth' })
    })

    const deleteButton = document.createElement('button')
    deleteButton.className = 'delete'
    deleteButton.textContent = '削除'
    deleteButton.addEventListener('click', async () => {
      if (!confirm('この日記を削除しますか？')) return

      const { error } = await supabase
        .from('diary_entries')
        .delete()
        .eq('id', entry.id)
        .eq('user_id', currentUser.id)

      if (error) {
        showDiaryMessage('削除できませんでした：' + error.message)
        return
      }

      showDiaryMessage('日記を削除しました。')
      if (editingId === entry.id) resetDiaryForm()
      await loadEntries()
    })

    article.append(date, title, body, editButton, deleteButton)
    entryList.appendChild(article)
  })
}

async function updateScreen(session) {
  currentUser = session?.user ?? null

  if (currentUser) {
    authArea.hidden = true
    userArea.hidden = false
    document.querySelector('#user-email').textContent = currentUser.email
    document.querySelector('#entry-date').value = todayString()
    await loadEntries()
  } else {
    authArea.hidden = false
    userArea.hidden = true
    currentUser = null
    entryList.replaceChildren()
  }
}

// ログイン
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

// 新規登録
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

// ログアウト
document.querySelector('#logout-button').addEventListener('click', async () => {
  const { error } = await supabase.auth.signOut()
  if (error) alert('ログアウトできませんでした：' + error.message)
})

// 日記の新規投稿・編集
diaryForm.addEventListener('submit', async (event) => {
  event.preventDefault()

  if (!currentUser) return

  const entry = {
    user_id: currentUser.id,
    entry_date: document.querySelector('#entry-date').value,
    title: document.querySelector('#entry-title').value.trim(),
    body: document.querySelector('#entry-body').value.trim()
  }

  if (!entry.title || !entry.body) {
    showDiaryMessage('タイトルと本文を入力してください。')
    return
  }

  showDiaryMessage('保存しています...')

  let result

  if (editingId) {
    result = await supabase
      .from('diary_entries')
      .update({
        entry_date: entry.entry_date,
        title: entry.title,
        body: entry.body
      })
      .eq('id', editingId)
      .eq('user_id', currentUser.id)
  } else {
    result = await supabase
      .from('diary_entries')
      .insert(entry)
  }

  if (result.error) {
    showDiaryMessage('保存できませんでした：' + result.error.message)
    return
  }

  showDiaryMessage(editingId ? '日記を更新しました！' : '日記を投稿しました！')
  resetDiaryForm()
  await loadEntries()
})

// 編集キャンセル
document.querySelector('#cancel-edit').addEventListener('click', () => {
  resetDiaryForm()
})

supabase.auth.onAuthStateChange((_event, session) => {
  void updateScreen(session)
})

const { data: { session } } = await supabase.auth.getSession()
await updateScreen(session)
