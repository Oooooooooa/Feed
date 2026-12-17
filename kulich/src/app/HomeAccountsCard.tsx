import { Link } from 'react-router-dom'
import { AccountAvatar, AccountNumber, AccountThumbnail } from './AccountVisuals'
import { HomeAccountOptions } from './HomeAccountOptions'
import { Button, CardLarge } from '../kit/components'
import { accountCurrencyBalances, formatRubles, overdraftAvailable, type Account, type BalanceView } from './accounts'

export function HomeAccountsCard({ accounts, accountHref, balance, linkInHeader, onOpen, onUpdate }: {
  accounts: Account[]
  accountHref: (suffix: string) => string
  balance: Pick<BalanceView, 'amount' | 'updated'>
  linkInHeader: boolean
  onOpen: () => void
  onUpdate: (account: Account) => void
}) {
  return (
    <CardLarge className="app-dashboard-accounts">
      <header className="app-accounts-header">
        <h2>На счетах</h2>
        {linkInHeader && <Button appearance="flat" size="m" className="app-accounts-header-link" onClick={onOpen}>Все</Button>}
      </header>
      <button className="app-accounts-balance" type="button" onClick={onOpen} aria-label="Все счета">
        <strong>{balance.amount}</strong>
        <span>Баланс актуален на {balance.updated}</span>
      </button>
      <ul className="app-accounts-list">
        {accounts.filter(({ group }) => group === 'home').map((account) => (
          <li className="app-account-row" key={account.suffix}>
            <AccountAvatar account={account} />
            <div className="app-account-copy">
              <strong>{account.amount}</strong>
              <Link className="app-account-detail-link" to={accountHref(account.suffix)} state={{ from: 'home' }}>{account.name}</Link>
              {account.status === 'opening' ? <span>В процессе открытия</span> : <AccountNumber account={account} />}
              {account.status === 'closed' && <span className="app-account-tag">Счёт закрыт</span>}
              {account.overdraft ? (
                <span className="app-account-tag">
                  С овердрафтом {formatRubles(accountCurrencyBalances([account], [account.suffix], 'statement')['₽'] + overdraftAvailable(account.overdraft))}
                </span>
              )
                : account.badge && <span className="app-account-tag">{account.badge}</span>}
              {account.status === 'blocked' && <span className="app-account-tag is-blocked">Заблокировано 780,45 ₽</span>}
            </div>
            {account.cards && <AccountThumbnail count={account.cards} />}
            <HomeAccountOptions account={account} onUpdate={onUpdate} />
          </li>
        ))}
      </ul>
      {!linkInHeader && <footer className="app-dashboard-card-footer">
        <Button appearance="secondary" size="m" onClick={onOpen}>Все счета</Button>
      </footer>}
    </CardLarge>
  )
}
