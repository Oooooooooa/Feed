import { useId, useRef, useState } from 'react'
import { AccountAvatar } from './AccountVisuals'
import { accountImage, accountCurrencyBalances, formatRubles, type Account, type BalanceMode } from './accounts'
import './balance-settings.css'

export function BalanceSettings({ accounts, mode, selected, onChange }: {
  accounts: Account[]
  mode: BalanceMode
  selected: string[]
  onChange: (selected: string[]) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const backdropDown = useRef(false)
  const [closing, setClosing] = useState(false)
  const title = useId()
  const description = useId()
  const totals = accountCurrencyBalances(accounts, selected, mode)
  const otherCurrencies = (['$', '¥'] as const).filter((currency) => totals[currency] !== 0)

  function close() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) dialog.current?.close()
    else setClosing(true)
  }

  function isOutside(event: { target: EventTarget; clientX: number; clientY: number }) {
    const element = dialog.current
    if (!element || event.target !== element) return false
    const rect = element.getBoundingClientRect()
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
  }

  return (
    <>
      <button type="button" aria-label="Настроить общий баланс" title="Настроить общий баланс" aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>
        <img src={accountImage('settings-solid.svg')} alt="" />
      </button>
      <dialog ref={dialog} className={`balance-settings${closing ? ' is-closing' : ''}`} aria-labelledby={title} aria-describedby={description}
        onClose={() => setClosing(false)}
        onCancel={(event) => { event.preventDefault(); close() }}
        onPointerDown={(event) => { backdropDown.current = isOutside(event) }}
        onClick={(event) => {
          if (backdropDown.current && isOutside(event)) close()
          backdropDown.current = false
        }}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget && event.animationName === 'balance-dialog-out') event.currentTarget.close()
        }}>
        <button className="balance-settings__close" type="button" aria-label="Закрыть" onClick={close}><span aria-hidden="true">×</span></button>
        <header className="balance-settings__header">
          <h2 id={title}>На счетах</h2>
          <div className="balance-settings__total" role="status" aria-atomic="true">
            <strong className="balance-settings__amount">{formatRubles(totals['₽'])}</strong>
            <span className="balance-settings__other-currencies">
              {otherCurrencies.map((currency) => (
                <span key={currency} className="balance-settings__currency-tag">
                  {totals[currency].toLocaleString('ru-RU', { maximumFractionDigits: 2 })} {currency}
                </span>
              ))}
            </span>
          </div>
          <p id={description}>В одном месте суммируем ваши деньги.<br />Выберите, какие счета учитывать.</p>
        </header>
        <section className="balance-settings__accounts" aria-label="Счета общего баланса">
          <div className="balance-settings__list">
            <section className="balance-settings__group">
              <h3 className="balance-settings__group-title">Расчётные счета · {accounts.length}</h3>
              {accounts.map((account) => (
                <label className="balance-settings__row" key={account.suffix}>
                  <AccountAvatar account={account} />
                  <div className="balance-settings__copy">
                    <strong>{account.amount}</strong>
                    <p>{account.name} <span>· {account.suffix}</span></p>
                  </div>
                  <input type="checkbox" role="switch" aria-label={`Учитывать: ${account.name} · ${account.suffix}`}
                    disabled={account.status === 'closed' || account.status === 'opening'}
                    checked={selected.includes(account.suffix)} onChange={(event) =>
                      onChange(event.target.checked ? [...selected, account.suffix] : selected.filter((suffix) => suffix !== account.suffix))} />
                  <span className="balance-settings__switch" aria-hidden="true" />
                </label>
              ))}
            </section>
          </div>
        </section>
      </dialog>
    </>
  )
}
