
const API = 'https://ВАШ_ID.mockapi.io/books';

// Общая функция для запросов
async function request(url, method = 'GET', body = null) {

    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
        const error = new Error('Ошибка: ' + response.status);
        error.status = response.status;
        throw error;
    }

    return response.json();
}

export const getBooks = (query = '') =>
    request(query ? `${API}?${query}` : API);

export const createBook = (book) =>
    request(API, 'POST', book);

export const updateBook = (id, book) =>
    request(`${API}/${id}`, 'PUT', book);

export const deleteBook = (id) =>
    request(`${API}/${id}`, 'DELETE');
