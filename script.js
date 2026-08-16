document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('memoForm');
    const titleInput = document.getElementById('title');
    const contentInput = document.getElementById('content');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    let toastTimeout;

    // 로컬 스토리지 키 정의
    const STORAGE_KEY_TITLE = 'local_notepad_title';
    const STORAGE_KEY_CONTENT = 'local_notepad_content';

    // 토스트 메시지 함수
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
        }, 3000);
    }

    // 페이지 로드 시 저장된 데이터 복원
    const savedTitle = localStorage.getItem(STORAGE_KEY_TITLE);
    const savedContent = localStorage.getItem(STORAGE_KEY_CONTENT);

    if (savedTitle) {
        titleInput.value = savedTitle;
    }
    if (savedContent) {
        contentInput.value = savedContent;
    }

    // 메모 저장 핸들러 (Submit)
    form.addEventListener('submit', (e) => {
        e.preventDefault(); // 기본 폼 제출 동작(새로고침) 방지

        const title = titleInput.value.trim();
        const content = contentInput.value.trim();

        try {
            localStorage.setItem(STORAGE_KEY_TITLE, title);
            localStorage.setItem(STORAGE_KEY_CONTENT, content);
            showToast('메모가 안전하게 저장되었습니다!');
        } catch (error) {
            showToast('메모 저장에 실패했습니다.', true);
            console.error(error);
        }
    });

    // 메모 초기화 핸들러 (Reset)
    form.addEventListener('reset', (e) => {
        // 입력 필드가 모두 비어있는 경우 확인창 생략
        if (!titleInput.value && !contentInput.value) {
            localStorage.removeItem(STORAGE_KEY_TITLE);
            localStorage.removeItem(STORAGE_KEY_CONTENT);
            showToast('메모장이 초기화되었습니다.');
            return;
        }

        const confirmReset = confirm('작성 중인 내용과 저장된 메모가 모두 삭제됩니다. 초기화하시겠습니까?');
        if (confirmReset) {
            localStorage.removeItem(STORAGE_KEY_TITLE);
            localStorage.removeItem(STORAGE_KEY_CONTENT);
            showToast('메모장이 초기화되었습니다.');
        } else {
            e.preventDefault(); // 취소 시 폼 리셋 방지
        }
    });
});
