import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Calendar,
  Target,
  AlertTriangle,
  ChevronRight,
  Lightbulb,
  IndianRupee,
} from 'lucide-react';

import Header from '../components/Header';
import ExpenseCard from '../components/ExpenseCard';
import IncomeCard from '../components/IncomeCard';
import BudgetCard from '../components/BudgetCard';
import BillReminderCard from '../components/BillReminderCard';
import ExpenseChart from '../components/ExpenseChart';

import { useExpenseStore } from '../store/expenseStore';
import Planner from '../components/Planner';
import { generateSavingsTips } from '../utils/predictions';

const Dashboard: React.FC = () => {
  const {
    expenses,
    incomes,
    budgets,
    billReminders,
    getUpcomingBills,
    getSavingsTips,
  } = useExpenseStore();

  const [activeTip, setActiveTip] = useState(0);

  const recentExpenses = expenses.slice(0, 2);
  const recentIncomes = incomes.slice(0, 1);
  const upcomingBills = getUpcomingBills().slice(0, 2);
  const activeBudgets = budgets.slice(0, 2);

  // Get savings tips
  const savingsTips = getSavingsTips();

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 300, damping: 24 },
    },
  };

  return (
    <div className="pb-20">
      <Header title="RupeeTrack" showProfile={true} showNotification={true} />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="overview px-4 py-4"
      >
        <motion.div variants={itemVariants} className="wide">
          <Planner />
        </motion.div>
        {/* Quick Actions */}
        <motion.div variants={itemVariants} className="mb-6">
          <h2 className="text-lg font-semibold mb-3">Quick Actions</h2>

          <div className="grid grid-cols-3 gap-3">
            <Link
              to="/add"
              className="card flex flex-col items-center justify-center py-4"
            >
              <div className="p-2 bg-primary-100 dark:bg-primary-900 rounded-full mb-2">
                <Plus
                  size={20}
                  className="text-primary-600 dark:text-primary-400"
                />
              </div>
              <span className="text-xs text-center">Add Expense</span>
            </Link>

            <Link
              to="/add?type=income"
              className="card flex flex-col items-center justify-center py-4"
            >
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-full mb-2">
                <IndianRupee
                  size={20}
                  className="text-green-600 dark:text-green-400"
                />
              </div>
              <span className="text-xs text-center">Add Income</span>
            </Link>

            <Link
              to="/settings"
              className="card flex flex-col items-center justify-center py-4"
            >
              <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-full mb-2">
                <Calendar
                  size={20}
                  className="text-orange-600 dark:text-orange-400"
                />
              </div>
              <span className="text-xs text-center">Bill Reminder</span>
            </Link>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="card history">
          <h2 className="text-lg font-semibold mb-4">Monthly expenses</h2>
          <ExpenseChart type="bar" />
        </motion.div>
        {/* Savings Tip */}
        {savingsTips.length > 0 && (
          <motion.div variants={itemVariants} className="mb-6">
            <div className="card bg-primary-50 dark:bg-primary-900/30 border border-primary-100 dark:border-primary-800">
              <div className="flex items-start">
                <div className="p-2 bg-primary-100 dark:bg-primary-800 rounded-full mr-3">
                  <Lightbulb
                    size={18}
                    className="text-primary-600 dark:text-primary-400"
                  />
                </div>

                <div className="flex-1">
                  <h3 className="font-medium text-primary-800 dark:text-primary-300 mb-1">
                    Savings Tip
                  </h3>
                  <p className="text-sm text-primary-700 dark:text-primary-400">
                    {savingsTips[activeTip]}
                  </p>
                </div>
              </div>

              {savingsTips.length > 1 && (
                <div className="flex justify-center mt-3">
                  {savingsTips.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveTip(index)}
                      className={`w-2 h-2 rounded-full mx-1 ${
                        activeTip === index
                          ? 'bg-primary-600 dark:bg-primary-400'
                          : 'bg-primary-200 dark:bg-primary-700'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Recent Income */}
        {recentIncomes.length > 0 && (
          <motion.div variants={itemVariants} className="mb-6">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold">Recent Income</h2>
              <Link
                to="/budget"
                className="text-primary-600 dark:text-primary-400 text-sm flex items-center"
              >
                View All <ChevronRight size={16} />
              </Link>
            </div>

            {recentIncomes.map((income) => (
              <IncomeCard key={income.id} income={income} />
            ))}
          </motion.div>
        )}

        {/* Recent Expenses */}
        <motion.div variants={itemVariants} className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-semibold">Recent Expenses</h2>
            <Link
              to="/expenses"
              className="text-primary-600 dark:text-primary-400 text-sm flex items-center"
            >
              View All <ChevronRight size={16} />
            </Link>
          </div>

          {recentExpenses.length > 0 ? (
            recentExpenses.map((expense) => (
              <ExpenseCard key={expense.id} expense={expense} />
            ))
          ) : (
            <div className="card flex items-center justify-center py-6">
              <div className="text-center">
                <div className="flex justify-center mb-2">
                  <AlertTriangle
                    size={24}
                    className="text-gray-400 dark:text-gray-500"
                  />
                </div>
                <p className="text-gray-500 dark:text-gray-400">
                  No expenses yet
                </p>
                <Link
                  to="/add"
                  className="btn-primary mt-3 inline-flex items-center"
                >
                  <Plus size={16} className="mr-1" />
                  Add Expense
                </Link>
              </div>
            </div>
          )}
        </motion.div>

        {/* Budgets */}
        {activeBudgets.length > 0 && (
          <motion.div variants={itemVariants} className="mb-6">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold">Active Budgets</h2>
              <Link
                to="/budget"
                className="text-primary-600 dark:text-primary-400 text-sm flex items-center"
              >
                View All <ChevronRight size={16} />
              </Link>
            </div>

            {activeBudgets.map((budget) => (
              <BudgetCard key={budget.id} budget={budget} />
            ))}
          </motion.div>
        )}

        {/* Upcoming Bills */}
        {upcomingBills.length > 0 && (
          <motion.div variants={itemVariants}>
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold">Upcoming Bills</h2>
              <Link
                to="/settings"
                className="text-primary-600 dark:text-primary-400 text-sm flex items-center"
              >
                View All <ChevronRight size={16} />
              </Link>
            </div>

            {upcomingBills.map((bill) => (
              <BillReminderCard key={bill.id} reminder={bill} />
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default Dashboard;
