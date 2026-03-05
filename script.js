let balance = 0;
let transactions = [];
let stories = [];
let githubConfig = null;
let fileSha = null;

async function init() {
    githubConfig = JSON.parse(sessionStorage.getItem('githubConfig') || 'null');

    if (!githubConfig) {
        document.getElementById('setupModal').classList.add('active');
        return;
    }

    await loadFromGithub();
    updateDisplay();
    updateStoryDisplay();
}

function saveGithubConfig() {
    const user = document.getElementById('githubUser').value.trim();
    const repo = document.getElementById('githubRepo').value.trim();
    const token = document.getElementById('githubToken').value.trim();

    if (!user || !repo || !token) {
        alert('请填写完整信息');
        return;
    }

    githubConfig = { user, repo, token };
    sessionStorage.setItem('githubConfig', JSON.stringify(githubConfig));
    document.getElementById('setupModal').classList.remove('active');
    init();
}

async function loadFromGithub() {
    const { user, repo, token } = githubConfig;
    const url = `https://api.github.com/repos/${user}/${repo}/contents/data.json`;

    try {
        const response = await fetch(url, {
            headers: { 'Authorization': `token ${token}` }
        });

        if (response.ok) {
            const file = await response.json();
            fileSha = file.sha;
            const content = JSON.parse(atob(file.content));
            balance = content.balance || 0;
            transactions = content.transactions || [];
            stories = content.stories || [];
        }
    } catch (error) {
        console.error('加载数据失败:', error);
        alert('加载数据失败，请检查配置');
    }
}

async function saveToGithub() {
    const { user, repo, token } = githubConfig;
    const url = `https://api.github.com/repos/${user}/${repo}/contents/data.json`;
    const content = btoa(JSON.stringify({ balance, transactions, stories }, null, 2));

    try {
        await fetch(url, {
            method: 'PUT',
            headers: {
                'Authorization': `token ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: 'Update love fund data',
                content,
                sha: fileSha
            })
        });
        await loadFromGithub();
    } catch (error) {
        console.error('保存数据失败:', error);
        alert('保存数据失败');
    }
}

function save() {
    saveToGithub();
}

function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));

    event.target.classList.add('active');
    document.getElementById(tab + 'Section').classList.add('active');
}

function deposit() {
    const amount = parseFloat(document.getElementById('depositAmount').value);
    const note = document.getElementById('depositNote').value;

    if (!amount || amount <= 0) {
        alert('请输入有效金额');
        return;
    }

    balance += amount;
    transactions.unshift({
        type: 'deposit',
        amount,
        note: note || '存入基金',
        date: new Date().toLocaleString('zh-CN')
    });

    save();
    updateDisplay();
    document.getElementById('depositAmount').value = '';
    document.getElementById('depositNote').value = '';
}

function withdraw() {
    const amount = parseFloat(document.getElementById('withdrawAmount').value);
    const note = document.getElementById('withdrawNote').value;

    if (!amount || amount <= 0) {
        alert('请输入有效金额');
        return;
    }

    if (amount > balance) {
        alert('余额不足');
        return;
    }

    balance -= amount;
    transactions.unshift({
        type: 'withdraw',
        amount,
        note: note || 'Tingyu取出',
        date: new Date().toLocaleString('zh-CN')
    });

    save();
    updateDisplay();
    document.getElementById('withdrawAmount').value = '';
    document.getElementById('withdrawNote').value = '';
}

function updateDisplay() {
    document.getElementById('balance').textContent = `¥${balance.toFixed(2)}`;

    const list = document.getElementById('transactionList');
    if (transactions.length === 0) {
        list.innerHTML = '<p style="text-align:center;color:#999;padding:20px;">暂无交易记录</p>';
        return;
    }

    list.innerHTML = transactions.map(t => `
        <div class="transaction">
            <div class="transaction-info">
                <div class="transaction-type">${t.type === 'deposit' ? '💰 存入' : '🎁 取出'}</div>
                <div class="transaction-note">${t.note}</div>
                <div class="transaction-date">${t.date}</div>
            </div>
            <div class="transaction-amount ${t.type === 'deposit' ? 'deposit-amount' : 'withdraw-amount'}">
                ${t.type === 'deposit' ? '+' : '-'}¥${t.amount.toFixed(2)}
            </div>
        </div>
    `).join('');
}

function showAddStory() {
    document.getElementById('addStoryForm').style.display = 'block';
}

function cancelStory() {
    document.getElementById('addStoryForm').style.display = 'none';
    document.getElementById('storyTitle').value = '';
    document.getElementById('storyContent').value = '';
}

function saveStory() {
    const title = document.getElementById('storyTitle').value.trim();
    const content = document.getElementById('storyContent').value.trim();

    if (!title || !content) {
        alert('请填写标题和内容');
        return;
    }

    stories.unshift({
        title,
        content,
        date: new Date().toLocaleString('zh-CN')
    });

    save();
    updateStoryDisplay();
    cancelStory();
}

function updateStoryDisplay() {
    const list = document.getElementById('storyList');
    if (stories.length === 0) {
        list.innerHTML = '<div class="story-card"><p style="text-align:center;color:#999;">还没有记录故事，点击上方按钮开始写下你们的回忆吧 💕</p></div>';
        return;
    }

    list.innerHTML = stories.map(s => `
        <div class="story-card">
            <h3>${s.title}</h3>
            <div class="story-date">${s.date}</div>
            <div class="story-content">${s.content}</div>
        </div>
    `).join('');
}

init();

