import { useState } from 'react';
import { useExpenseStore } from '../store/expenseStore';

export default function Planner() {
  const {
    currency,
    getRemainingBudget,
    getTotalExpensesForCurrentMonth,
    getTotalIncomeForCurrentMonth,
  } = useExpenseStore();
  const [amount, setAmount] = useState('');
  const today = new Date();
  const days =
    new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() -
    today.getDate() +
    1;
  const income = getTotalIncomeForCurrentMonth();
  const spent = getTotalExpensesForCurrentMonth();
  const balance = getRemainingBudget();
  const invalid =
    Number(amount) < 0 ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) > 1e12;
  const after = balance - (invalid ? 0 : Number(amount));
  const cash = (value: number) =>
    currency + value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  return (
    <div className="plan">
      <section className="balance">
        <p>
          {today.toLocaleDateString('en-IN', {
            month: 'long',
            year: 'numeric',
          })}{' '}
          · Balance
        </p>
        <h2>{cash(balance)}</h2>
        <div className="flex gap-6 flex-wrap">
          <div>
            Income<strong>{cash(income)}</strong>
          </div>
          <div>
            Expenses<strong>{cash(spent)}</strong>
          </div>
        </div>
        <div className="track">
          <div
            style={{
              transform:
                'scaleX(' + (income ? Math.min(spent / income, 1) : 0) + ')',
            }}
          />
        </div>
        <small>
          {income > 0
            ? Math.round((spent / income) * 100) + '% of income spent'
            : 'Add income to see your spending ratio'}
        </small>
      </section>
      <section className="card estimate">
        <h2>Plan a purchase</h2>
        <label htmlFor="testAmount">Planned expense ({currency})</label>
        <div className="flex gap-3">
          <input
            type="number"
            inputMode="decimal"
            placeholder="0"
            id="testAmount"
            value={amount}
            min="0"
            step="0.01"
            onChange={(e) => setAmount(e.target.value)}
          />
          <button onClick={() => setAmount('')}>Reset</button>
        </div>
        <output aria-live="polite">
          {invalid
            ? 'Enter an amount between 0 and 1 trillion'
            : after < 0
              ? cash(-after) + ' over balance'
              : cash(Math.floor((after * 100 + 1e-5) / days) / 100) + ' / day'}
        </output>
        <p>
          Balance minus this purchase, split across {days}{' '}
          {days === 1 ? 'day' : 'days'} including today. Preview only.
        </p>
      </section>
    </div>
  );
}
