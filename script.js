document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('memoForm');
    const titleInput = document.getElementById('title');
    const contentInput = document.getElementById('content');
    const deleteBtn = document.getElementById('deleteBtn');
    const newNoteBtn = document.getElementById('newNoteBtn');
    const searchBar = document.getElementById('searchBar');
    const noteListContainer = document.getElementById('noteList');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    // Constants & State variables
    const STORAGE_KEY = 'local_notepad_notes_array';
    let notes = [];
    let currentNoteId = null;
    let toastTimeout;

    // 1. Toast Alert
    function showToast(message, isError = false) {
        clearTimeout(toastTimeout);
        toastMessage.textContent = message;
        
        if (isError) {
            toast.style.background = 'rgba(239, 68, 68, 0.9)';
            toast.style.boxShadow = '0 10px 25px rgba(239, 68, 68, 0.35)';
        } else {
            toast.style.background = 'rgba(99, 102, 241, 0.9)';
            toast.style.boxShadow = '0 10px 25px rgba(99, 102, 241, 0.35)';
        }

        toast.classList.add('show');
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    }

    // 2. Load Notes from localStorage
    function loadNotes() {
        try {
            const rawData = localStorage.getItem(STORAGE_KEY);
            notes = rawData ? JSON.parse(rawData) : [];
            // Sort by updatedAt descending
            notes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        } catch (e) {
            console.error('Failed to load notes', e);
            notes = [];
        }
    }

    // 3. Save Notes to localStorage
    function saveNotesToStorage() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
        } catch (e) {
            showToast('데이터 저장 공간이 부족합니다.', true);
            console.error(e);
        }
    }

    // 4. Format Date for List Item
    function formatDate(isoString) {
        const date = new Date(isoString);
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${month}/${day} ${hours}:${minutes}`;
    }

    // 5. Render Note List
    function renderNoteList(filterText = '') {
        noteListContainer.innerHTML = '';
        const filteredNotes = notes.filter(note => {
            const query = filterText.toLowerCase();
            return note.title.toLowerCase().includes(query) || 
                   note.content.toLowerCase().includes(query);
        });

        if (filteredNotes.length === 0) {
            noteListContainer.innerHTML = `
                <div class="note-list-empty">
                    ${filterText ? '검색 결과가 없습니다.' : '작성된 메모가 없습니다.<br>새 메모를 추가해 보세요!'}
                </div>
            `;
            return;
        }

        filteredNotes.forEach(note => {
            const noteItem = document.createElement('div');
            noteItem.className = `note-item ${note.id === currentNoteId ? 'active' : ''}`;
            noteItem.dataset.id = note.id;

            // Content preview (first 40 characters)
            const previewText = note.content.length > 40 ? 
                                note.content.substring(0, 40) + '...' : 
                                note.content;

            noteItem.innerHTML = `
                <div class="note-item-title">${note.title || '제목 없음'}</div>
                <div class="note-item-preview">${previewText || '내용 없음'}</div>
                <div class="note-item-date">${formatDate(note.updatedAt)}</div>
            `;

            // Click note to load into editor
            noteItem.addEventListener('click', () => selectNote(note.id));

            noteListContainer.appendChild(noteItem);
        });
    }

    // 6. Select a Note
    function selectNote(id) {
        currentNoteId = id;
        const note = notes.find(n => n.id === id);
        if (note) {
            titleInput.value = note.title;
            contentInput.value = note.content;
            deleteBtn.style.display = 'inline-flex'; // Show delete button
        }
        renderNoteList(searchBar.value);
    }

    // 7. Clear Editor / Set to New Note State
    function clearEditor() {
        currentNoteId = null;
        titleInput.value = '';
        contentInput.value = '';
        deleteBtn.style.display = 'none'; // Hide delete button
        
        // Remove active class from list items
        document.querySelectorAll('.note-item').forEach(item => {
            item.classList.remove('active');
        });
        
        titleInput.focus();
    }

    // 8. Event Listener: New Note Button
    newNoteBtn.addEventListener('click', () => {
        // If there's unsaved writing, confirm before clearing
        const isUnsaved = titleInput.value.trim() !== '' || contentInput.value.trim() !== '';
        
        if (isUnsaved && currentNoteId === null) {
            if (confirm('작성 중인 메모가 있습니다. 새 메모를 작성하시겠습니까?')) {
                clearEditor();
            }
        } else {
            clearEditor();
        }
    });

    // 9. Event Listener: Search Bar
    searchBar.addEventListener('input', (e) => {
        renderNoteList(e.target.value);
    });

    // 10. Event Listener: Save Note (Form Submit)
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = titleInput.value.trim();
        const content = contentInput.value.trim();
        const nowIsoString = new Date().toISOString();

        if (currentNoteId === null) {
            // Create new note
            const newNote = {
                id: Date.now().toString(),
                title: title,
                content: content,
                updatedAt: nowIsoString
            };
            notes.unshift(newNote); // Add to beginning of array
            currentNoteId = newNote.id;
            showToast('새 메모가 저장되었습니다.');
        } else {
            // Update existing note
            const noteIndex = notes.findIndex(n => n.id === currentNoteId);
            if (noteIndex !== -1) {
                notes[noteIndex].title = title;
                notes[noteIndex].content = content;
                notes[noteIndex].updatedAt = nowIsoString;
                
                // Move updated note to the top of list
                const updatedNote = notes.splice(noteIndex, 1)[0];
                notes.unshift(updatedNote);
                
                showToast('메모가 저장되었습니다.');
            }
        }

        saveNotesToStorage();
        deleteBtn.style.display = 'inline-flex'; // Make sure delete button is visible
        renderNoteList(searchBar.value);
    });

    // 11. Event Listener: Delete Note
    deleteBtn.addEventListener('click', () => {
        if (currentNoteId === null) return;

        if (confirm('이 메모를 삭제하시겠습니까?')) {
            const noteIndex = notes.findIndex(n => n.id === currentNoteId);
            if (noteIndex !== -1) {
                notes.splice(noteIndex, 1);
                saveNotesToStorage();
                showToast('메모가 삭제되었습니다.');
                clearEditor();
                renderNoteList(searchBar.value);
            }
        }
    });

    // 12. Initialize App
    loadNotes();
    renderNoteList();

    // Select the first note by default if available
    if (notes.length > 0) {
        selectNote(notes[0].id);
    } else {
        clearEditor();
    }
});
