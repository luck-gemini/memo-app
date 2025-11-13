import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [memos, setMemos] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editValue, setEditValue] = useState('')
  const [filter, setFilter] = useState('all')

  // 从localStorage加载备忘录
  useEffect(() => {
    const savedMemos = localStorage.getItem('memos')
    if (savedMemos) {
      setMemos(JSON.parse(savedMemos))
    }
  }, [])

  // 保存备忘录到localStorage
  useEffect(() => {
    localStorage.setItem('memos', JSON.stringify(memos))
  }, [memos])

  // 添加备忘录
  const addMemo = () => {
    if (inputValue.trim() === '') return
    
    const newMemo = {
      id: Date.now(),
      text: inputValue,
      completed: false,
      createdAt: new Date().toLocaleString('zh-CN'),
      priority: 'normal'
    }
    
    setMemos([newMemo, ...memos])
    setInputValue('')
  }

  // 删除备忘录
  const deleteMemo = (id) => {
    setMemos(memos.filter(memo => memo.id !== id))
  }

  // 切换完成状态
  const toggleComplete = (id) => {
    setMemos(memos.map(memo => 
      memo.id === id ? { ...memo, completed: !memo.completed } : memo
    ))
  }

  // 开始编辑
  const startEdit = (id, text) => {
    setEditingId(id)
    setEditValue(text)
  }

  // 保存编辑
  const saveEdit = (id) => {
    if (editValue.trim() === '') return
    setMemos(memos.map(memo => 
      memo.id === id ? { ...memo, text: editValue } : memo
    ))
    setEditingId(null)
    setEditValue('')
  }

  // 取消编辑
  const cancelEdit = () => {
    setEditingId(null)
    setEditValue('')
  }

  // 设置优先级
  const setPriority = (id, priority) => {
    setMemos(memos.map(memo => 
      memo.id === id ? { ...memo, priority } : memo
    ))
  }

  // 过滤备忘录
  const filteredMemos = memos.filter(memo => {
    if (filter === 'active') return !memo.completed
    if (filter === 'completed') return memo.completed
    return true
  })

  // 清除已完成
  const clearCompleted = () => {
    setMemos(memos.filter(memo => !memo.completed))
  }

  return (
    <div className="app">
      <header className="header">
        <h1>📝 我的备忘录</h1>
        <p className="subtitle">记录生活点滴，规划美好未来</p>
      </header>

      <div className="input-container">
        <input
          type="text"
          className="memo-input"
          placeholder="记录一件事情..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addMemo()}
        />
        <button className="add-btn" onClick={addMemo}>添加</button>
      </div>

      <div className="filter-container">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          全部 ({memos.length})
        </button>
        <button 
          className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
          onClick={() => setFilter('active')}
        >
          进行中 ({memos.filter(m => !m.completed).length})
        </button>
        <button 
          className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          已完成 ({memos.filter(m => m.completed).length})
        </button>
        {memos.some(m => m.completed) && (
          <button className="clear-btn" onClick={clearCompleted}>
            清除已完成
          </button>
        )}
      </div>

      <div className="memo-list">
        {filteredMemos.length === 0 ? (
          <div className="empty-state">
            <p>暂无备忘录</p>
            <p className="empty-hint">开始添加你的第一条备忘录吧！</p>
          </div>
        ) : (
          filteredMemos.map(memo => (
            <div 
              key={memo.id} 
              className={`memo-item ${memo.completed ? 'completed' : ''} priority-${memo.priority}`}
            >
              <div className="memo-content">
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={memo.completed}
                  onChange={() => toggleComplete(memo.id)}
                />
                
                {editingId === memo.id ? (
                  <input
                    type="text"
                    className="edit-input"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && saveEdit(memo.id)}
                    autoFocus
                  />
                ) : (
                  <div className="memo-text-container">
                    <span className="memo-text">{memo.text}</span>
                    <span className="memo-time">{memo.createdAt}</span>
                  </div>
                )}
              </div>

              <div className="memo-actions">
                {editingId === memo.id ? (
                  <>
                    <button className="action-btn save" onClick={() => saveEdit(memo.id)}>✓</button>
                    <button className="action-btn cancel" onClick={cancelEdit}>✕</button>
                  </>
                ) : (
                  <>
                    <select 
                      className="priority-select"
                      value={memo.priority}
                      onChange={(e) => setPriority(memo.id, e.target.value)}
                    >
                      <option value="low">低</option>
                      <option value="normal">中</option>
                      <option value="high">高</option>
                    </select>
                    <button className="action-btn edit" onClick={() => startEdit(memo.id, memo.text)}>✎</button>
                    <button className="action-btn delete" onClick={() => deleteMemo(memo.id)}>🗑</button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <footer className="footer">
        <p>数据保存在本地浏览器中</p>
      </footer>
    </div>
  )
}

export default App
