import { useState } from 'react'
import { accountImage, accountNumber, type Account } from './accounts'

export function AccountAvatar({ account }: { account: Account }) {
  const status = account.status
  return (
    <span className="app-account-avatar" data-status={status}>
      <span className="app-account-avatar-crop">
        <img src={accountImage(account.icon)} alt="" />
      </span>
      {status && (
        <span className="app-account-lock" aria-hidden="true">
          <img src={accountImage(status === 'opening' ? 'clock-hands.svg' : 'blocked-lock-exact.svg')} alt="" />
        </span>
      )}
    </span>
  )
}

export function AccountThumbnail({ count }: { count: number }) {
  const cardForm = new Intl.PluralRules('ru-RU').select(count)
  const label = cardForm === 'one' ? 'карта' : cardForm === 'few' ? 'карты' : 'карт'
  return (
    <span className="app-account-cards">
      <img src={accountImage('tui-card-thumbnail.png')} alt="" />
      <span>{count} {label}</span>
    </span>
  )
}

export function AccountNumber({ account, showFeedback }: { account: Account; showFeedback?: boolean }) {
  const number = accountNumber(account)
  const [copyLabel, setCopyLabel] = useState('Скопировать номер счета')
  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(number.replaceAll('.', ''))
      setCopyLabel('Номер скопирован')
    } catch {
      setCopyLabel('Не удалось скопировать номер')
    }
  }
  return (
    <div className="app-account-number">
      <span>{number}</span>
      <button type="button" aria-label={copyLabel} onClick={() => void copyNumber()}>
        <img src={accountImage('copy.svg')} alt="" />
      </button>
      {showFeedback && copyLabel !== 'Скопировать номер счета' && <small role="status">{copyLabel}</small>}
    </div>
  )
}
