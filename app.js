
import { supabase } from './supabase.js'

const BUCKET = 'diary-photos'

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
    }/* 日記一覧の編集・削除ボタン */
#app button.secondary,
#app button.delete {
  padding: 5px 10px;
  font-size: 12px;
  border-radius: 6px;
  min-height: auto;
  width: auto;
  background: transparent;
  color: #9a8998;
  border: none;
  box-shadow: none;
}

#app button.secondary:hover,
#app button.delete:hover {
  background: transparent;
  color: #61405F;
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
    #app .diary-photo {
      display: block;
      width: 100%;
      max-height: 420px;
      object-fit: contain;
      border-radius: 8px;
      margin: 12px 0;
    }
    #app .current-photo {
      max-width: 100%;
      max-height: 200px;
      border-radius: 8px;
    }
      /* カレンダー */
    #app .calendar {
      margin: 32px 0;
      padding: 20px;
      background: #F1EBE4;
      border-radius: 12px;
    }

    #app .calendar-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }

    #app .calendar-header button {
      width: auto;
      padding: 6px 12px;
      margin: 0;
      background: transparent;
      color: #61405F;
      border: none;
    }

    #app .calendar-title {
      font-size: 17px;
      font-weight: bold;
    }

    #app .calendar-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 4px;
      text-align: center;
    }

    #app .calendar-weekday {
      font-size: 12px;
      padding: 8px 0;
      color: #88758a;
    }

    #app .calendar-day {
      min-width: 0;
      padding: 8px 0;
      margin: 0;
      background: transparent;
      color: #61405F;
      border: none;
      font-size: 13px;
    }

    #app .calendar-day.has-entry::after {
      content: '';
      display: block;
      width: 4px;
      height: 4px;
      margin: 3px auto 0;
      border-radius: 50%;
      background: #9B7899;
    }

    #app .calendar-day:disabled {
      visibility: hidden;
    }

    #app .calendar-day:hover {
      background: #E5D9E5;
    }</style>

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

      <label for="entry-photo">写真</label>
      <input id="entry-photo" type="file" accept="image/*">
      <p>写真を追加・変更する場合は、ここから選んでください。</p>

      <div id="current-photo"></div>
      <label id="remove-photo-label" hidden>
        <input id="remove-photo" type="checkbox" style="width:auto;">
        この写真を日記から外す
      </label>

      <button id="save-button" type="submit">日記を保存する</button>
      <button id="cancel-edit" class="secondary" type="button" hidden>編集をキャンセル</button>
    </form>

    <p id="diary-message" class="message" aria-live="polite"></p>

        <h2>カレンダー</h2>
    <div class="calendar">
      <div class="calendar-header">
        <button id="calendar-prev" type="button">‹</button>
        <span id="calendar-title" class="calendar-title"></span>
        <button id="calendar-next" type="button">›</button>
      </div>
      <div id="calendar-grid" class="calendar-grid"></div>
    </div>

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
const calendarTitle = document.querySelector('#calendar-title')
const calendarGrid = document.querySelector('#calendar-grid')
const calendarPrev = document.querySelector('#calendar-prev')
const calendarNext = document.querySelector('#calendar-next')

let calendarDate = new Date()
let calendarEntries = []
let currentUser = null
let editingId = null
let editingPhotoPath = null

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
  editingPhotoPath = null
  diaryForm.reset()
  document.querySelector('#entry-date').value = todayString()
  document.querySelector('#save-button').textContent = '日記を保存する'
  document.querySelector('#cancel-edit').hidden = true
  document.querySelector('#current-photo').replaceChildren()
  document.querySelector('#remove-photo-label').hidden = true
  showDiaryMessage('')
}

// 写真をアップロード
async function uploadPhoto(file) {
  if (!file.type.startsWith('image/')) {
    throw new Error('画像ファイルを選択してください。')
  }

  const extension =
    (file.name.split('.').pop() || 'jpg')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '') || 'jpg'

  const path =
    `${currentUser.id}/${crypto.randomUUID()}.${extension}`

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false
    })

  if (error) throw error

  return path
}

// Private写真の閲覧用URLを発行
async function getPhotoUrl(path) {
  if (!path) return null

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, 3600)

  if (error) {
    console.error('写真URLの取得エラー:', error.message)
    return null
  }

  return data.signedUrl
}
// カレンダーを表示
function renderCalendar() {
  const year = calendarDate.getFullYear()
  const month = calendarDate.getMonth()

  calendarTitle.textContent = `${year}年${month + 1}月`
  calendarGrid.replaceChildren()

  const weekdays = ['日', '月', '火', '水', '木', '金', '土']

  weekdays.forEach(day => {
    const label = document.createElement('div')
    label.className = 'calendar-weekday'
    label.textContent = day
    calendarGrid.appendChild(label)
  })

  const firstDay = new Date(year, month, 1).getDay()
  const lastDate = new Date(year, month + 1, 0).getDate()

  for (let i = 0; i < firstDay; i++) {
    const blank = document.createElement('div')
    calendarGrid.appendChild(blank)
  }

  for (let day = 1; day <= lastDate; day++) {
    const dateString =
      `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'calendar-day'
    button.textContent = day

    const hasEntry = calendarEntries.some(
      entry => entry.entry_date === dateString
    )

    if (hasEntry) {
      button.classList.add('has-entry')
    }

    button.addEventListener('click', () => {
      const target = entryList.querySelector(
        `[data-entry-date="${dateString}"]`
      )

      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        })
      }
    })

    calendarGrid.appendChild(button)
  }
}

// 前月・翌月に移動
calendarPrev.addEventListener('click', () => {
  calendarDate = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth() - 1,
    1
  )
  renderCalendar()
})

calendarNext.addEventListener('click', () => {
  calendarDate = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth() + 1,
    1
  )
  renderCalendar()
})
// 日記一覧を読み込む
async function loadEntries() {
  entryList.textContent = '日記を読み込んでいます...'

  const { data, error } = await supabase
    .from('diary_entries')
    .select('id, entry_date, title, body, photo_path')
    .eq('user_id', currentUser.id)
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false })

    if (error) {
    entryList.textContent =
      '日記を読み込めませんでした：' + error.message
    return
  }

  calendarEntries = data || []
  renderCalendar()

  entryList.replaceChildren()

  if (!data || data.length === 0) {
    entryList.textContent =
      'まだ日記がありません。最初の日記を書いてみましょう。'
    return
  }

  for (const entry of data) {
    const article = document.createElement('article')
    article.className = 'entry'
    article.dataset.entryDate = entry.entry_date

    const date = document.createElement('p')
    date.className = 'entry-date'
    date.textContent = entry.entry_date

    const title = document.createElement('h3')
    title.textContent = entry.title

    const body = document.createElement('p')
    body.className = 'entry-body'
    body.textContent = entry.body

    article.append(date, title, body)

    if (entry.photo_path) {
      const photoUrl = await getPhotoUrl(entry.photo_path)

      if (photoUrl) {
        const img = document.createElement('img')
        img.className = 'diary-photo'
        img.src = photoUrl
        img.alt = entry.title
        article.appendChild(img)
      }
    }

    const editButton = document.createElement('button')
    editButton.className = 'secondary'
    editButton.textContent = '編集'

    editButton.addEventListener('click', async () => {
      editingId = entry.id
      editingPhotoPath = entry.photo_path

      document.querySelector('#entry-date').value = entry.entry_date
      document.querySelector('#entry-title').value = entry.title
      document.querySelector('#entry-body').value = entry.body
      document.querySelector('#save-button').textContent = '変更を保存する'
      document.querySelector('#cancel-edit').hidden = false

      const currentPhoto = document.querySelector('#current-photo')
      const removeLabel = document.querySelector('#remove-photo-label')
      currentPhoto.replaceChildren()

      if (entry.photo_path) {
        const url = await getPhotoUrl(entry.photo_path)

        if (url) {
          const img = document.createElement('img')
          img.src = url
          img.alt = '現在の日記の写真'
          img.className = 'current-photo'
          currentPhoto.appendChild(img)
        }

        removeLabel.hidden = false
      } else {
        removeLabel.hidden = true
      }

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

      if (entry.photo_path) {
        const { error: photoError } = await supabase.storage
          .from(BUCKET)
          .remove([entry.photo_path])

        if (photoError) {
          showDiaryMessage('日記は削除しましたが、写真の削除に失敗しました。')
        } else {
          showDiaryMessage('日記と写真を削除しました。')
        }
      } else {
        showDiaryMessage('日記を削除しました。')
      }

      if (editingId === entry.id) resetDiaryForm()
      await loadEntries()
    })

    article.append(editButton, deleteButton)
    entryList.appendChild(article)
  }
}

// ログイン後の画面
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
    showMessage('確認メールを送信しました。')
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

  const file = document.querySelector('#entry-photo').files[0]
  const removePhoto = document.querySelector('#remove-photo').checked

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

  let newPhotoPath = null
  let photoPath = editingPhotoPath

  try {
    if (file) {
      newPhotoPath = await uploadPhoto(file)
      photoPath = newPhotoPath
    } else if (removePhoto) {
      photoPath = null
    }

    let result

    if (editingId) {
      result = await supabase
        .from('diary_entries')
        .update({
          entry_date: entry.entry_date,
          title: entry.title,
          body: entry.body,
          photo_path: photoPath
        })
        .eq('id', editingId)
        .eq('user_id', currentUser.id)
    } else {
      result = await supabase
        .from('diary_entries')
        .insert({
          ...entry,
          photo_path: photoPath
        })
    }

    if (result.error) {
      if (newPhotoPath) {
        await supabase.storage.from(BUCKET).remove([newPhotoPath])
      }
      showDiaryMessage('保存できませんでした：' + result.error.message)
      return
    }

    if (
      editingId &&
      editingPhotoPath &&
      editingPhotoPath !== photoPath
    ) {
      const { error: oldPhotoError } = await supabase.storage
        .from(BUCKET)
        .remove([editingPhotoPath])

      if (oldPhotoError) {
        showDiaryMessage('日記は更新しましたが、古い写真の削除に失敗しました。')
      }
    }

    showDiaryMessage(editingId ? '日記を更新しました！' : '日記を投稿しました！')
    resetDiaryForm()
    await loadEntries()

  } catch (error) {
    if (newPhotoPath) {
      await supabase.storage.from(BUCKET).remove([newPhotoPath])
    }
    showDiaryMessage('写真を保存できませんでした：' + error.message)
  }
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
