let balance = 0;
let transactions = [];

function init() {
    const saved = localStorage.getItem('loveFund');
    if (saved) {
        const data = JSON.parse(saved);
        balance = data.balance || 0;
        transactions = data.transactions || [];
    }
    updateDisplay();
}

function save() {
    localStorage.setItem('loveFund', JSON.stringify({ balance, transactions }));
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

init();

