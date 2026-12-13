
const questionText = document.querySelector('#question-text');
const answers = document.querySelector('#answers');

const state = {
    questions: [],
    currentIndex: 0,
    score: 0,
};

const fetchQuestions = () => {
    return fetch('questions.json')
        .then((response) => {
            if (!response.ok) {
                throw new Error('Не удалось загрузить вопросы');
            }

            return response.json();
        });
};

const getBestScore = () => {
    const bestScore = localStorage.getItem('bestScore');
    return bestScore ? parseInt(bestScore) : 0;
};

const renderBestScore = () => {
    const bestScore = getBestScore();

    document.querySelector('#best-score').textContent =
        `Лучший результат: ${bestScore} из ${state.questions.length}`;
};

const showScreen = (screenId) => {
    document.querySelectorAll('section').forEach((section) => {
        section.classList.add('d-none');
    });

    document.querySelector(`#${screenId}`).classList.remove('d-none');
};

const renderQuestion = () => {
    answers.replaceChildren();

    const currentQuestion = state.questions[state.currentIndex];

    questionText.textContent = currentQuestion.question;

    document.querySelector('#question-number').textContent =
        `Вопрос ${state.currentIndex + 1} из ${state.questions.length}`;

    document.querySelector('#question-category').textContent =
        currentQuestion.category;

    const progress = (state.currentIndex / state.questions.length) * 100;
    document.querySelector('#progress-bar').style.width = `${progress}%`;

    for (let i = 0; i < currentQuestion.answers.length; i++) {
        const button = document.createElement('button');

        button.classList.add('btn', 'answer-button');
        button.textContent = currentQuestion.answers[i];

        button.addEventListener('click', () => {
            handleAnswerClick(i);
        });

        answers.append(button);
    }
};

const handleAnswerClick = (selectedIndex) => {
    const currentQuestion = state.questions[state.currentIndex];

    if (selectedIndex === currentQuestion.correctIndex) {
        state.score++;
    }

    state.currentIndex++;

    if (state.currentIndex < state.questions.length) {
        renderQuestion();
    } else {
        finishGame();
    }
};

const finishGame = () => {
    answers.replaceChildren();

    document.querySelector('#progress-bar').style.width = '100%';

    document.querySelector('#result-text').textContent =
        `Ваш результат: ${state.score} из ${state.questions.length}`;

    if (state.score > getBestScore()) {
        localStorage.setItem('bestScore', state.score);
    }

    document.querySelector('#result-best-score').textContent =
        `Лучший результат: ${getBestScore()} из ${state.questions.length}`;

    renderBestScore();

    showScreen('result-screen');
};

const startGame = () => {
    state.currentIndex = 0;
    state.score = 0;

    renderQuestion();
    showScreen('question-screen');
};

const startButton = document.querySelector('#start-button');
const restartButton = document.querySelector('#restart-button');
const homeButton = document.querySelector('#home-button');

startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', startGame);

homeButton.addEventListener('click', () => {
    renderBestScore();
    showScreen('start-screen');
});

fetchQuestions()
    .then((questions) => {
        state.questions = questions;

        renderBestScore();

        document.querySelector('#loading-text').textContent = '';
        startButton.disabled = false;
    })
    .catch(() => {
        document.querySelector('#loading-text').textContent = '';
        document.querySelector('#error-text').textContent =
            'Не удалось загрузить вопросы. Попробуйте обновить страницу.';
    });
