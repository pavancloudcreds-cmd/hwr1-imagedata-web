import React, { useState, useRef, useCallback } from 'react'

const CLOUDINARY_CLOUD_NAME = 'YOUR_CLOUD_NAME'
const CLOUDINARY_UPLOAD_PRESET = 'YOUR_UPLOAD_PRESET'
const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`

const MAX_FILES = 50
const CONCURRENCY = 3
const ACCEPT = 'image/jpeg,image/jpg,image/png,image/heic,image/heif'
const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'image/heif'])
const C = '#1D9E75'

function fmtSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

function uid() {
  return Math.random().toString(36).slice(2, 11)
}

function ImageIcon() {
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">
      <rect x="6" y="10" width="40" height="32" rx="5" stroke={C} strokeWidth="2.5" fill="none" />
      <circle cx="18" cy="22" r="4" fill={C} opacity="0.4" />
      <path d="M6 36l12-12 10 10 7-7 11 11" stroke={C} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-label="Uploaded">
      <circle cx="11" cy="11" r="11" fill="#22c55e" />
      <path d="M6 11.5l3.5 3.5 6.5-7" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ErrorIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-label="Failed">
      <circle cx="11" cy="11" r="11" fill="#ef4444" />
      <path d="M7.5 7.5l7 7M14.5 7.5l-7 7" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function BigCheckIcon() {
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">
      <path d="M10 26l11 11 21-21" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function FileRow({ file }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      padding: '10px 0',
      borderBottom: '1px solid #f0f0f0',
      gap: 12,
    }}>
      <img
        src={file.preview}
        alt=""
        style={{
          width: 44,
          height: 44,
          borderRadius: 8,
          objectFit: 'cover',
          flexShrink: 0,
          backgroundColor: '#f0f0f0',
        }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13,
          fontWeight: 500,
          color: '#222',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {file.name}
        </div>
        <div style={{ fontSize: 12, color: '#888' }}>{file.size}</div>
        {file.status === 'uploading' && (
          <div style={{ marginTop: 5 }}>
            <div style={{ height: 3, backgroundColor: '#e8e8e8', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${file.progress}%`,
                backgroundColor: C,
                borderRadius: 2,
                transition: 'width 0.1s linear',
              }} />
            </div>
            <span style={{ fontSize: 11, color: '#999', display: 'block', marginTop: 2 }}>
              {file.progress}%
            </span>
          </div>
        )}
      </div>
      <div style={{ flexShrink: 0, width: 22, display: 'flex', justifyContent: 'center' }}>
        {file.status === 'done' && <CheckIcon />}
        {file.status === 'error' && <ErrorIcon />}
      </div>
    </div>
  )
}

function SuccessScreen({ count, onReset }) {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f5f5f0',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      fontFamily: 'system-ui, -apple-system, sans-serif',
      textAlign: 'center',
    }}>
      <div style={{
        width: 96,
        height: 96,
        borderRadius: '50%',
        backgroundColor: C,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 28,
      }}>
        <BigCheckIcon />
      </div>
      <h1 style={{ margin: '0 0 10px', fontSize: 28, fontWeight: 700, color: '#222' }}>
        Photos uploaded!
      </h1>
      <p style={{ margin: '0 0 8px', fontSize: 16, color: '#444' }}>
        {count} photo{count !== 1 ? 's' : ''} sent successfully. Thank you!
      </p>
      <p style={{ margin: '0 0 36px', fontSize: 14, color: '#888' }}>
        You can close this page now.
      </p>
      <button
        onClick={onReset}
        style={{
          background: 'none',
          border: `2px solid ${C}`,
          color: C,
          borderRadius: 12,
          padding: '14px 28px',
          fontSize: 15,
          fontWeight: 600,
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        Upload more photos
      </button>
    </div>
  )
}

export default function App() {
  const [files, setFiles] = useState([])
  const [screen, setScreen] = useState('upload')
  const [uploading, setUploading] = useState(false)
  const [successCount, setSuccessCount] = useState(0)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef(null)

  const addFiles = useCallback((incoming) => {
    const valid = [...incoming].filter(f => ACCEPTED_TYPES.has(f.type))
    setFiles(prev => {
      const slots = MAX_FILES - prev.length
      if (slots <= 0) return prev
      const toAdd = valid.slice(0, slots).map(f => ({
        id: uid(),
        file: f,
        name: f.name,
        size: fmtSize(f.size),
        preview: URL.createObjectURL(f),
        status: 'pending',
        progress: 0,
      }))
      return [...prev, ...toAdd]
    })
  }, [])

  const updateFile = useCallback((id, status, progress) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, status, progress } : f))
  }, [])

  const clearAll = useCallback(() => {
    setFiles(prev => {
      prev.forEach(f => URL.revokeObjectURL(f.preview))
      return []
    })
  }, [])

  const handleInput = useCallback((e) => {
    addFiles(e.target.files)
    e.target.value = ''
  }, [addFiles])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    addFiles(e.dataTransfer.files)
  }, [addFiles])

  const handleUpload = useCallback(async () => {
    if (uploading) return
    const pending = files.filter(f => f.status === 'pending')
    if (pending.length === 0) return

    setUploading(true)
    let done = 0

    const uploadOne = (item) => new Promise(resolve => {
      const xhr = new XMLHttpRequest()
      const fd = new FormData()
      fd.append('file', item.file)
      fd.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
      fd.append('folder', 'neuralife-notebooks')
      fd.append('tags', 'neuralife-notebook')

      updateFile(item.id, 'uploading', 0)

      xhr.upload.onprogress = e => {
        if (e.lengthComputable)
          updateFile(item.id, 'uploading', Math.round((e.loaded / e.total) * 100))
      }
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          updateFile(item.id, 'done', 100)
          done++
        } else {
          updateFile(item.id, 'error', 0)
        }
        resolve()
      }
      xhr.onerror = () => {
        updateFile(item.id, 'error', 0)
        resolve()
      }
      xhr.open('POST', UPLOAD_URL)
      xhr.send(fd)
    })

    const queue = [...pending]
    const worker = async () => {
      while (queue.length > 0) {
        const item = queue.shift()
        if (item) await uploadOne(item)
      }
    }

    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, pending.length) }, worker))

    setSuccessCount(done)
    setUploading(false)
    setScreen('success')
  }, [files, uploading, updateFile])

  const reset = useCallback(() => {
    setFiles(prev => {
      prev.forEach(f => URL.revokeObjectURL(f.preview))
      return []
    })
    setScreen('upload')
    setSuccessCount(0)
    setUploading(false)
  }, [])

  if (screen === 'success') {
    return <SuccessScreen count={successCount} onReset={reset} />
  }

  const hasFiles = files.length > 0
  const doneCount = files.filter(f => f.status === 'done').length

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f5f5f0',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      {/* Header */}
      <header style={{ backgroundColor: C, color: '#fff', padding: '20px 20px 40px' }}>
        <div style={{ maxWidth: 480, margin: '0 auto' }}>
          <span style={{
            display: 'block',
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            opacity: 0.8,
            marginBottom: 8,
          }}>
            NeuraLife
          </span>
          <h1 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 700, lineHeight: 1.25 }}>
            Upload notebook photos
          </h1>
          <p style={{ margin: 0, fontSize: 14, opacity: 0.85 }}>
            Select all your notebook photos from your gallery
          </p>
        </div>
      </header>

      {/* Main */}
      <main style={{ maxWidth: 480, margin: '0 auto', padding: '0 16px 48px' }}>
        {/* Card */}
        <div style={{
          backgroundColor: '#fff',
          borderRadius: 16,
          boxShadow: '0 2px 16px rgba(0,0,0,0.09)',
          padding: 20,
          marginTop: -20,
        }}>
          {/* Drop zone */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Tap to select photos"
            onClick={() => inputRef.current?.click()}
            onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            style={{
              border: `2px dashed ${dragOver ? C : '#c5e8de'}`,
              borderRadius: 12,
              backgroundColor: dragOver ? '#edf9f4' : '#f7fdf9',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '32px 20px',
              cursor: 'pointer',
              gap: 8,
              transition: 'border-color 0.15s, background-color 0.15s',
              WebkitTapHighlightColor: 'transparent',
              userSelect: 'none',
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              multiple
              style={{ display: 'none' }}
              onChange={handleInput}
            />
            <ImageIcon />
            <span style={{ fontSize: 16, fontWeight: 600, color: C }}>
              Tap to select photos
            </span>
            <span style={{ fontSize: 13, color: '#777' }}>
              Select multiple photos at once
            </span>
          </div>

          {/* File list */}
          {hasFiles && (
            <>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 16,
                marginBottom: 8,
              }}>
                <span style={{ fontSize: 13, color: '#555', fontWeight: 500 }}>
                  {files.length} photo{files.length !== 1 ? 's' : ''} selected
                </span>
                {!uploading && (
                  <button
                    onClick={clearAll}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#aaa',
                      fontSize: 13,
                      cursor: 'pointer',
                      padding: 0,
                      textDecoration: 'underline',
                      WebkitTapHighlightColor: 'transparent',
                    }}
                  >
                    Clear all
                  </button>
                )}
              </div>

              {/* Overall progress bar */}
              {uploading && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ height: 5, backgroundColor: '#e8e8e8', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${files.length ? (doneCount / files.length) * 100 : 0}%`,
                      backgroundColor: C,
                      borderRadius: 3,
                      transition: 'width 0.3s ease',
                    }} />
                  </div>
                  <span style={{ fontSize: 12, color: '#888', marginTop: 4, display: 'block' }}>
                    {doneCount} / {files.length} uploaded
                  </span>
                </div>
              )}

              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {files.map(f => <FileRow key={f.id} file={f} />)}
              </div>
            </>
          )}
        </div>

        {/* Action button */}
        <div style={{ marginTop: 16 }}>
          {!hasFiles ? (
            <button
              onClick={() => inputRef.current?.click()}
              style={{
                width: '100%',
                padding: 16,
                backgroundColor: C,
                color: '#fff',
                border: 'none',
                borderRadius: 12,
                fontSize: 16,
                fontWeight: 700,
                cursor: 'pointer',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              Open gallery
            </button>
          ) : (
            <button
              onClick={handleUpload}
              disabled={uploading}
              style={{
                width: '100%',
                padding: 16,
                backgroundColor: uploading ? '#b8b8b8' : C,
                color: '#fff',
                border: 'none',
                borderRadius: 12,
                fontSize: 16,
                fontWeight: 700,
                cursor: uploading ? 'not-allowed' : 'pointer',
                WebkitTapHighlightColor: 'transparent',
                transition: 'background-color 0.15s',
              }}
            >
              {uploading
                ? 'Uploading...'
                : `Upload ${files.length} photo${files.length !== 1 ? 's' : ''}`}
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
