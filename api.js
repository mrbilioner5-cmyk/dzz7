
import {
    getBooks,
    createBook,
    updateBook,
    deleteBook
} from './api.js';

const bookForm = document.querySelector('#bookForm');
const booksList = document.querySelector('#booksList');
const readFilter = document.querySelector('#readFilter');
const searchInput = document.querySelector('#searchInput');
const sortSelect = document.querySelector('#sortSelect');
const orderSelect = document.querySelector('#orderSelect');
const loadMoreBtn = document.querySelector('#loadMoreBtn');
const message = document.querySelector('#message');


let page = 1;
const limit = 5;


async function loadBooks(addMore = false) {

    if (!addMore) {
        page = 1;
        booksList.innerHTML = '';
    }

    message.textContent = 'Загрузка...';

    const params = new URLSearchParams();

    if (readFilter.value !== 'all') {
        params.set('isRead', readFilter.value);
    }

   
    if (searchInput.value.trim() !== '') {
        params.set('search', searchInput.value.trim());
    }


    params.set('sortBy', sortSelect.value);
    params.set('order', orderSelect.value);

    params.set('page', page);
    params.set('limit', limit);

    try {

        const books = await getBooks(params.toString());

        message.textContent = '';

        if (books.length === 0) {

            if (!addMore) {
                message.textContent = 'Ничего не найдено';
            }

            loadMoreBtn.classList.add('hidden');
            return;
        }

        books.forEach(book => {
            renderBook(book);
        });

        if (books.length < limit) {
            loadMoreBtn.classList.add('hidden');
        } else {
            loadMoreBtn.classList.remove('hidden');
        }

    } catch (error) {

        console.log(error);

        if (error.status === 404) {

            if (!addMore) {
                booksList.innerHTML = '';
                message.textContent = 'Ничего не найдено';
            } else {
                message.textContent = '';
            }

            loadMoreBtn.classList.add('hidden');

        } else {
            message.textContent = 'Ошибка загрузки книг. Проверь API.';
            loadMoreBtn.classList.add('hidden');
        }
    }
}

function renderBook(book) {

    const card = document.createElement('div');
    card.classList.add('book-card');

    const title = document.createElement('h3');
    title.textContent = book.title;

    const author = document.createElement('p');
    author.textContent = '✍ Автор: ' + book.author;

    const year = document.createElement('p');
    year.textContent = '📅 Год: ' + book.year;

    const status = document.createElement('p');
    status.classList.add('status');

    status.textContent = book.isRead
        ? '✓ Прочитана'
        : '○ Не прочитана';

    const readButton = document.createElement('button');

    readButton.textContent = book.isRead
        ? 'Отметить как непрочитанную'
        : 'Отметить как прочитанную';

    readButton.addEventListener('click', async () => {

        try {

            await updateBook(book.id, {
                ...book,
                isRead: !book.isRead
            });

            loadBooks();

        } catch (error) {

            console.log(error);
            alert('Ошибка изменения статуса');

        }
    });

   
    const deleteButton = document.createElement('button');

    deleteButton.textContent = 'Удалить';
    deleteButton.classList.add('delete-btn');

    deleteButton.addEventListener('click', async () => {

        try {

            await deleteBook(book.id);

            card.remove();

            // Если удалили последнюю книгу на странице,
            // обновляем список с первой страницы
            if (booksList.children.length === 0) {
                loadBooks();
            }

        } catch (error) {

            console.log(error);
            alert('Ошибка удаления книги');

        }
    });

    card.append(
        title,
        author,
        year,
        status,
        readButton,
        deleteButton
    );

    booksList.append(card);
}

bookForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const formData = new FormData(bookForm);

    const data = Object.fromEntries(formData);

    console.log(data);

  

    data.year = Number(data.year);
    data.isRead = formData.has('isRead');

    try {

        await createBook(data);

        bookForm.reset();

        loadBooks();

    } catch (error) {

        console.log(error);
        alert('Не удалось добавить книгу');

    }
});

readFilter.addEventListener('change', () => {
    loadBooks();
});


searchInput.addEventListener('input', () => {
    loadBooks();
});


sortSelect.addEventListener('change', () => {
    loadBooks();
});

orderSelect.addEventListener('change', () => {
    loadBooks();
});


loadMoreBtn.addEventListener('click', () => {

    page++;

    loadBooks(true);
});


loadBooks();
