const QUIZ_LENGTH = 15;
const QUESTION_FILE = 'question.json';

const landingPage = document.getElementById('landing-page');
const quizPage = document.getElementById('quiz-page');
const resultsPage = document.getElementById('results-page');
const startButton = document.getElementById('start-quiz-btn');
const nextButton = document.getElementById('next-question-btn');
const questionText = document.getElementById('question-text');
const optionsForm = document.getElementById('options-form');
const progressBarFill = document.getElementById('progress-bar-fill');
const progressBarText = document.getElementById('progress-bar-text');
const finalScoreElement = document.getElementById('final-score');
const customMessageElement = document.getElementById('custom-message');

let allQuestions = [];
let quizQuestions = [];
let currentQuestionIndex = 0;
let score = 0;

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

async function fetchQuestions() {
    try {
        const response = await fetch(QUESTION_FILE);
        allQuestions = await response.json();
        
        // Enable button when data is successfully loaded
        startButton.disabled = false;
        startButton.textContent = 'Start Quiz';
        

    } catch (error) {
        questionText.innerHTML = "Error loading quiz data. Please check the JSON file path.";
        startButton.textContent = 'Data Load Error';
    }
}

function startQuiz() {
    // Select 15 questions randomly
    const shuffledQuestions = shuffleArray([...allQuestions]);
    quizQuestions = shuffledQuestions.slice(0, QUIZ_LENGTH);
    
    currentQuestionIndex = 0;
    score = 0;

    landingPage.style.display = 'none';
    quizPage.style.display = 'block';
    resultsPage.style.display = 'none';

    loadQuestion();
}

function loadQuestion() {
    // Check if the quiz is over
    if (currentQuestionIndex >= QUIZ_LENGTH) {
        showResults();
        return;
    }

    const currentQ = quizQuestions[currentQuestionIndex];
    
    questionText.textContent = `Q${currentQuestionIndex + 1}: ${currentQ.question}`;
    
    optionsForm.innerHTML = '';
    
    // Render options
    currentQ.options.forEach((optionText, index) => {
        const optionId = `option-${index}`;
        
        const label = document.createElement('label');
        label.htmlFor = optionId;
        
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'quiz-option';
        radio.id = optionId;
        radio.value = index;

        // Enable Next button on selection
        radio.addEventListener('change', () => {
            nextButton.disabled = false;
        });

        label.appendChild(radio);
        label.appendChild(document.createTextNode(optionText));
        optionsForm.appendChild(label);
    });

    nextButton.disabled = true;
    
    updateProgressBar();
}

function nextQuestion() {
    const selectedOption = optionsForm.querySelector('input[name="quiz-option"]:checked');

    if (!selectedOption) {
        alert("Please select an answer before continuing.");
        return;
    }

    const currentQ = quizQuestions[currentQuestionIndex];
    const selectedAnswerIndex = parseInt(selectedOption.value);
    
    if (selectedAnswerIndex === currentQ.answer) {
        score++;
    }

    currentQuestionIndex++;
    loadQuestion();
}

function updateProgressBar() {
    const progress = (currentQuestionIndex / QUIZ_LENGTH) * 100;
    progressBarFill.style.width = `${progress}%`;
    
    // Update progress text (show "15 of 15" on the final question)
    const displayIndex = Math.min(currentQuestionIndex + 1, QUIZ_LENGTH);
    progressBarText.textContent = `Question ${displayIndex} of ${QUIZ_LENGTH}`;
}

function showResults() {
    quizPage.style.display = 'none';
    resultsPage.style.display = 'block';

    finalScoreElement.textContent = `Your Score: ${score} / ${QUIZ_LENGTH}`;

    let message = "";
    const percentage = (score / QUIZ_LENGTH) * 100;

    // Custom message logic based on percentage
    if (percentage === 100) {
        message = "Perfect Score! You are a Web Dev Master! 🥇";
    } else if (percentage >= 80) {
        message = "Excellent! You have a strong grasp of the basics. 🌟";
    } else if (percentage >= 50) {
        message = "Good effort! Keep studying to improve your score. 👍";
    } else {
        message = "Needs improvement. Review the fundamentals and try again! 📚";
    }

    customMessageElement.textContent = message;
}

// --- Event Listeners and Initialization ---
startButton.addEventListener('click', startQuiz);
nextButton.addEventListener('click', nextQuestion);

// Initial call to load the questions and enable the start button
fetchQuestions();