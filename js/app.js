// Text Analyzer App

class TextAnalyzer {
    constructor() {
        this.commonWords = new Set([
            'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i',
            'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
            'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
            'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
            'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
            'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take',
            'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see',
            'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over',
            'also', 'after', 'use', 'how', 'our', 'work', 'first', 'well', 'way',
            'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us',
            'is', 'are', 'was', 'were', 'been', 'has', 'had', 'did', 'does',
        ]);
        this.init();
    }

    init() {
        const input = document.getElementById('textInput');
        input.addEventListener('input', () => this.analyze());

        document.getElementById('pasteBtn').addEventListener('click', async () => {
            const text = await navigator.clipboard.readText();
            input.value = text;
            this.analyze();
        });

        document.getElementById('sampleBtn').addEventListener('click', () => {
            input.value = `The quick brown fox jumps over the lazy dog. This classic pangram contains every letter of the English alphabet at least once.

Programming is the art of telling a computer what to do. Good code is its own best documentation. As you're about to add a comment, ask yourself, "How can I improve the code so that this comment isn't needed?"

In the world of software development, readability counts. Beautiful is better than ugly. Explicit is better than implicit. Simple is better than complex. Complex is better than complicated.

The best way to learn programming is by doing. Start with small projects, build something useful, and gradually take on bigger challenges. Every expert was once a beginner.`;
            this.analyze();
        });

        document.getElementById('clearBtn').addEventListener('click', () => {
            input.value = '';
            this.analyze();
        });

        document.getElementById('excludeCommon').addEventListener('change', () => this.analyze());

        // Text tools
        document.querySelectorAll('.tool-card').forEach(btn => {
            btn.addEventListener('click', () => this.applyTool(btn.dataset.action));
        });
    }

    analyze() {
        const text = document.getElementById('textInput').value;

        // Basic counts
        const chars = text.length;
        const charsNoSpace = text.replace(/\s/g, '').length;
        const words = text.trim() ? text.trim().split(/\s+/) : [];
        const wordCount = words.length;
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);

        // Times
        const readTime = Math.max(1, Math.ceil(wordCount / 200));
        const speakTime = Math.max(1, Math.ceil(wordCount / 130));

        // Average word length
        const avgLen = wordCount > 0 ? (words.reduce((s, w) => s + w.length, 0) / wordCount).toFixed(1) : '0';

        // Update stats
        document.getElementById('wordCount').textContent = wordCount.toLocaleString();
        document.getElementById('charCount').textContent = chars.toLocaleString();
        document.getElementById('charNoSpace').textContent = charsNoSpace.toLocaleString();
        document.getElementById('sentenceCount').textContent = sentences.length;
        document.getElementById('paragraphCount').textContent = paragraphs.length;
        document.getElementById('readTime').textContent = `${readTime} min`;
        document.getElementById('speakTime').textContent = `${speakTime} min`;
        document.getElementById('avgWordLen').textContent = avgLen;

        // Readability
        this.calcReadability(words, sentences);

        // Word frequency
        this.calcFrequency(words);
    }

    calcReadability(words, sentences) {
        if (words.length < 10 || sentences.length < 1) {
            document.getElementById('fleschScore').textContent = '—';
            document.getElementById('fleschBar').style.width = '0%';
            document.getElementById('fleschDesc').textContent = 'Need more text';
            document.getElementById('gradeLevel').textContent = '—';
            document.getElementById('gradeDesc').textContent = 'Need more text';
            document.getElementById('avgSentLen').textContent = '—';
            return;
        }

        const wordCount = words.length;
        const sentCount = sentences.length;
        const syllableCount = words.reduce((s, w) => s + this.countSyllables(w), 0);

        // Flesch Reading Ease
        const flesch = 206.835 - 1.015 * (wordCount / sentCount) - 84.6 * (syllableCount / wordCount);
        const fleschClamped = Math.max(0, Math.min(100, Math.round(flesch)));

        let desc = '';
        if (fleschClamped >= 90) desc = 'Very Easy (5th grade)';
        else if (fleschClamped >= 80) desc = 'Easy (6th grade)';
        else if (fleschClamped >= 70) desc = 'Fairly Easy (7th grade)';
        else if (fleschClamped >= 60) desc = 'Standard (8-9th grade)';
        else if (fleschClamped >= 50) desc = 'Fairly Difficult (10-12th)';
        else if (fleschClamped >= 30) desc = 'Difficult (College)';
        else desc = 'Very Difficult (Graduate)';

        document.getElementById('fleschScore').textContent = fleschClamped;
        document.getElementById('fleschBar').style.width = `${fleschClamped}%`;
        document.getElementById('fleschDesc').textContent = desc;

        // Flesch-Kincaid Grade Level
        const grade = 0.39 * (wordCount / sentCount) + 11.8 * (syllableCount / wordCount) - 15.59;
        const gradeClamped = Math.max(1, Math.min(18, Math.round(grade)));
        document.getElementById('gradeLevel').textContent = gradeClamped;

        let gradeDesc = '';
        if (gradeClamped <= 5) gradeDesc = 'Elementary school';
        else if (gradeClamped <= 8) gradeDesc = 'Middle school';
        else if (gradeClamped <= 12) gradeDesc = 'High school';
        else gradeDesc = 'College level';
        document.getElementById('gradeDesc').textContent = gradeDesc;

        // Avg sentence length
        document.getElementById('avgSentLen').textContent = Math.round(wordCount / sentCount);
    }

    countSyllables(word) {
        word = word.toLowerCase().replace(/[^a-z]/g, '');
        if (word.length <= 3) return 1;
        word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
        word = word.replace(/^y/, '');
        const matches = word.match(/[aeiouy]{1,2}/g);
        return matches ? matches.length : 1;
    }

    calcFrequency(words) {
        const excludeCommon = document.getElementById('excludeCommon').checked;
        const freq = {};

        words.forEach(w => {
            const word = w.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (!word || word.length < 2) return;
            if (excludeCommon && this.commonWords.has(word)) return;
            freq[word] = (freq[word] || 0) + 1;
        });

        const sorted = Object.entries(freq)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 20);

        const container = document.getElementById('frequencyList');
        if (sorted.length === 0) {
            container.innerHTML = '<div style="color:var(--text-muted);font-size:14px;">No words to show</div>';
            return;
        }

        container.innerHTML = sorted.map(([word, count]) => `
            <div class="freq-item">
                <span class="freq-word">${word}</span>
                <span class="freq-count">${count}</span>
            </div>
        `).join('');
    }

    applyTool(action) {
        const input = document.getElementById('textInput');
        let text = input.value;

        switch (action) {
            case 'uppercase': text = text.toUpperCase(); break;
            case 'lowercase': text = text.toLowerCase(); break;
            case 'titlecase': text = text.replace(/\w\S*/g, t => t.charAt(0).toUpperCase() + t.substr(1).toLowerCase()); break;
            case 'sentencecase': text = text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, c => c.toUpperCase()); break;
            case 'reverse': text = text.split('').reverse().join(''); break;
            case 'removeSpaces': text = text.replace(/  +/g, ' ').replace(/\n\n\n+/g, '\n\n').trim(); break;
            case 'removeDuplicates': text = [...new Set(text.split('\n'))].join('\n'); break;
            case 'sortLines': text = text.split('\n').sort().join('\n'); break;
        }

        input.value = text;
        this.analyze();
    }
}

document.addEventListener('DOMContentLoaded', () => new TextAnalyzer());
