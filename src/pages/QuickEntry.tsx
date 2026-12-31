import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { format, subDays } from 'date-fns';
import { Check, Mic, ArrowUpRight } from 'lucide-react';
import Header from '../components/Header';
import VoiceInput from '../components/VoiceInput';
import { useExpenseStore } from '../store/expenseStore';
import { expenseCategories, paymentMethods } from '../utils/categories';

export default function QuickEntry() {
  const [params] = useSearchParams();
  const {
    currency,
    expenses,
    incomes,
    addExpense,
    addIncome,
    deleteIncome,
    deleteExpense,
  } = useExpenseStore();
  const [income, setIncome] = useState(params.get('type') === 'income');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [source, setSource] = useState('Salary');
  const [payment, setPayment] = useState('upi');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [voice, setVoice] = useState(false);
  const [saved, setSaved] = useState<{
    id: string;
    income: boolean;
    message: string;
  } | null>(null);
  const [message, setMessage] = useState('');
  const recent = income ? incomes.slice(0, 3) : expenses.slice(0, 3);
  const label = income ? 'income' : 'expense';
  const today = format(new Date(), 'yyyy-MM-dd');
  function save(e: React.FormEvent) {
    e.preventDefault();
    if (
      !/^\d+(\.\d{1,2})?$/.test(amount) ||
      Number(amount) <= 0 ||
      Number(amount) > 1e12
    ) {
      setMessage('Enter a positive amount with up to two decimals.');
      return;
    }
    const description =
      note.trim() ||
      (income
        ? source
        : expenseCategories.find((c) => c.id === category)?.name || 'Other');
    const base = {
      amount: Number(amount),
      description,
      date,
      isRecurring: false,
    };
    if (income) addIncome({ ...base, source });
    else addExpense({ ...base, category, paymentMethod: payment, tags: [] });
    const state = useExpenseStore.getState();
    setSaved({
      id: (income ? state.incomes : state.expenses)[0].id,
      income,
      message: currency + amount + ' ' + label + ' saved',
    });
    setAmount('');
    setNote('');
    setMessage('');
    setDate(today);
  }
  return (
    <div className="pb-28">
      <Header title="Quick entry" showBack />
      <section className="entry card">
        <div className="switch">
          {['Expense', 'Income'].map((v, i) => (
            <button
              key={v}
              aria-pressed={income === !!i}
              onClick={() => {
                setIncome(!!i);
                setVoice(false);
                setNote('');
                setSaved(null);
                setMessage('');
              }}
            >
              {v}
            </button>
          ))}
        </div>
        {saved && (
          <div className="saved" role="status">
            <Check size={18} />
            {saved.message}
            <button
              onClick={() => {
                saved.income ? deleteIncome(saved.id) : deleteExpense(saved.id);
                setSaved(null);
                setMessage('Entry removed');
              }}
            >
              Undo
            </button>
            <Link to="/">Done</Link>
          </div>
        )}
        {message && <p role="alert">{message}</p>}
        {recent.length > 0 && (
          <div className="choices">
            <small>Reuse</small>
            {recent.map((row) => (
              <button
                key={row.id}
                onClick={() => {
                  setAmount(String(row.amount));
                  setNote(row.description);
                  setDate(today);
                  setSaved(null);
                  if ('source' in row) setSource(row.source);
                  else {
                    setCategory(row.category);
                    setPayment(row.paymentMethod);
                  }
                }}
              >
                {row.description || label} · {currency}
                {row.amount}
              </button>
            ))}
          </div>
        )}
        {!income && voice && (
          <VoiceInput
            onResult={(v) => {
              if (v.amount) setAmount(String(v.amount));
              if (v.description) setNote(v.description);
              if (expenseCategories.some((c) => c.id === v.category))
                setCategory(v.category!);
              setVoice(false);
            }}
          />
        )}
        <form onSubmit={save}>
          <label htmlFor="money">Amount</label>
          <div className="money">
            {currency}
            <input
              id="money"
              inputMode="decimal"
              placeholder="0"
              required
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setMessage('');
              }}
            />
            {!income && (
              <button
                type="button"
                aria-label="Voice entry"
                aria-pressed={voice}
                onClick={() => setVoice(!voice)}
              >
                <Mic />
              </button>
            )}
          </div>
          <div className="choices">
            {(income ? [1000, 5000, 10000, 25000] : [50, 100, 200, 500]).map(
              (v) => (
                <button
                  type="button"
                  key={v}
                  onClick={() => setAmount(String(v))}
                >
                  {currency}
                  {v}
                </button>
              ),
            )}
          </div>
          {income ? (
            <label>
              Source
              <input
                value={source}
                required
                onChange={(e) => setSource(e.target.value)}
              />
            </label>
          ) : (
            <>
              <div className="choices">
                {expenseCategories
                  .filter((c) =>
                    ['food', 'transport', 'groceries', 'shopping'].includes(
                      c.id,
                    ),
                  )
                  .map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      aria-pressed={category === c.id}
                      onClick={() => setCategory(c.id)}
                    >
                      <c.icon size={17} />
                      {c.name}
                    </button>
                  ))}
              </div>
              <div className="pair">
                <label>
                  Category
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {expenseCategories.map((c) => (
                      <option value={c.id} key={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Paid with
                  <select
                    value={payment}
                    onChange={(e) => setPayment(e.target.value)}
                  >
                    {paymentMethods.map((m) => (
                      <option value={m.id} key={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </>
          )}
          <label>
            Note (optional)
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={income ? 'Salary, freelance…' : 'Lunch, cab ride…'}
            />
          </label>
          <div className="choices">
            <button
              type="button"
              aria-pressed={date === today}
              onClick={() => setDate(today)}
            >
              Today
            </button>
            <button
              type="button"
              aria-pressed={
                date === format(subDays(new Date(), 1), 'yyyy-MM-dd')
              }
              onClick={() =>
                setDate(format(subDays(new Date(), 1), 'yyyy-MM-dd'))
              }
            >
              Yesterday
            </button>
            <input
              aria-label="Entry date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <button type="submit" className="save">
            Save {label}
            <Check size={18} />
          </button>
        </form>
        <Link to={income ? '/budget' : '/add/details'}>
          {income
            ? 'Recurring income and budgets'
            : 'Detailed entry, tags and recurring expenses'}{' '}
          <ArrowUpRight size={16} />
        </Link>
      </section>
    </div>
  );
}
