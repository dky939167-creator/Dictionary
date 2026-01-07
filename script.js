const inputField = document.getElementById('userInput');
const searchBtn = document.getElementById('searchBtn');
const resultBox = document.getElementById('resultBox');
const loadingText = document.getElementById('loadingText');
const meaningsList = document.getElementById('meaningsList');

let currentAudio = null;

async function startSearch() {
    const word = inputField.value.trim();

    if (!word) {
        alert("Please enter a word first!");
        return;
    }

    resultBox.style.display = 'none';
    loadingText.style.display = 'block';

    try {
        const response = await fetch(
            `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
        );

        if (!response.ok) {
            throw new Error("Word not found. Please try another word.");
        }

        const data = await response.json();
        renderResult(data[0]);

    } catch (error) {
        alert(error.message);
    } finally {
        loadingText.style.display = 'none';
    }
}

function renderResult(info) {
    document.getElementById('targetWord').innerText = info.word;
    document.getElementById('phoneticLabel').innerText = info.phonetic || "";

    const audioBtn = document.getElementById('audioBtn');
    const audioSource = info.phonetics.find(p => p.audio);

    if (audioSource) {
        audioBtn.style.display = 'block';
        currentAudio = new Audio(audioSource.audio);
        audioBtn.onclick = () => currentAudio.play();
    } else {
        audioBtn.style.display = 'none';
    }

    meaningsList.innerHTML = "";

    info.meanings.forEach(item => {
        const block = document.createElement('div');
        block.className = "meaning-block";

        const definition = item.definitions[0].definition;

        let example = "";
        for (const def of item.definitions) {
            if (def.example) {
                example = def.example;
                break;
            }
        }

        const finalExample = example
            ? `"${example}"`
            : `Could you provide an example for "${info.word}"?`;

        block.innerHTML = `
            <div class="part-of-speech">${item.partOfSpeech}</div>
            <div class="text-gray-800 mt-1 text-lg leading-snug">${definition}</div>
            <div class="example-box">
                <span class="font-bold text-gray-400 not-italic mr-1">Example:</span>
                ${finalExample}
            </div>
        `;

        meaningsList.appendChild(block);
    });

    resultBox.style.display = 'block';
}

searchBtn.addEventListener('click', startSearch);
inputField.addEventListener('keypress', e => {
    if (e.key === 'Enter') startSearch();
});
