// Simple Expense Tracker - no backend
const form = document.getElementById('transaction-form');
const list = document.getElementById('list');
const balanceEl = document.getElementById('balance');
const moneyPlus = document.getElementById('money-plus');
const moneyMinus = document.getElementById('money-minus');
const filterEl = document.getElementById('filter');
const searchEl = document.getElementById('search');
const themeToggle = document.getElementById('themeToggle');

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

function generateId(){return Date.now() + Math.floor(Math.random()*1000)}

function addTransactionFromForm(e){
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;
  const date = document.getElementById('date').value;
  if(!title || !amount || !date) return;
  const tx = {id: generateId(), title, amount, category, date};
  transactions.push(tx);
  update();
  form.reset();
}

function updateLocalStorage(){
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

function removeTransaction(id){
  const el = document.querySelector(`[data-id="${id}"]`);
  if(el){
    el.classList.add('fade-out');
    setTimeout(()=>{
      transactions = transactions.filter(t=>t.id !== id);
      update();
    },220);
  }
}

function renderList(items){
  list.innerHTML = '';
  items.forEach(tx=>{
    const li = document.createElement('li');
    li.className = 'fade-in';
    li.setAttribute('data-id', tx.id);
    const sign = tx.amount >= 0 ? '+' : '-';
    const amtClass = tx.amount >= 0 ? 'income' : 'expense';
    li.innerHTML = `
      <div class="details">
        <div>
          <div class="title">${tx.title}</div>
          <div class="meta">${tx.category} • ${tx.date}</div>
        </div>
      </div>
      <div>
        <div class="amount ${amtClass}">${sign}$${Math.abs(tx.amount).toFixed(2)}</div>
        <button class="delete" onclick="removeTransaction(${tx.id})">✕</button>
      </div>
    `;
    list.appendChild(li);
  });
}

function calculate(){
  const amounts = transactions.map(t=>t.amount);
  const total = amounts.reduce((a,b)=>a+b,0);
  const income = amounts.filter(a=>a>0).reduce((a,b)=>a+b,0);
  const expense = amounts.filter(a=>a<0).reduce((a,b)=>a+b,0);
  balanceEl.innerText = `$${total.toFixed(2)}`;
  moneyPlus.innerText = `$${income.toFixed(2)}`;
  moneyMinus.innerText = `$${Math.abs(expense).toFixed(2)}`;
}

function applyFilters(){
  const cat = filterEl.value;
  const q = searchEl.value.trim().toLowerCase();
  let items = transactions.slice().reverse();
  if(cat !== 'all') items = items.filter(t=>t.category === cat);
  if(q) items = items.filter(t=>t.title.toLowerCase().includes(q));
  renderList(items);
}

// Chart
let chart;
function updateChart(){
  const expenses = transactions.filter(t=>t.amount<0);
  const sums = {};
  expenses.forEach(e=>{sums[e.category] = (sums[e.category]||0) + Math.abs(e.amount)});
  const labels = Object.keys(sums);
  const data = Object.values(sums);
  if(!chart){
    const ctx = document.getElementById('pieChart').getContext('2d');
    chart = new Chart(ctx,{
      type:'pie',
      data:{labels, datasets:[{data, backgroundColor:['#ef4444','#f97316','#f59e0b','#10b981','#3b82f6','#8b5cf6']} ]},
      options:{plugins:{legend:{position:'bottom'}}}
    });
  } else {
    chart.data.labels = labels;
    chart.data.datasets[0].data = data;
    chart.update();
  }
}

function update(){
  updateLocalStorage();
  calculate();
  applyFilters();
  updateChart();
}

// Theme
themeToggle.addEventListener('change', (e)=>{
  document.documentElement.classList.toggle('theme-dark', e.target.checked);
  localStorage.setItem('dark', e.target.checked);
});
if(localStorage.getItem('dark') === 'true'){ themeToggle.checked = true; document.documentElement.classList.add('theme-dark'); }

form.addEventListener('submit', addTransactionFromForm);
filterEl.addEventListener('change', applyFilters);
searchEl.addEventListener('input', applyFilters);

// initial render
update();
