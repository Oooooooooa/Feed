import { IconSvg } from '../icons/inline'
import './cell-operation.css'

export type CellOperationProps = {
  variant: 'expense' | 'income' | 'card'
  title: string
  description: string
  amount: string
  amountSuffix: string
  account: string
  avatarSrc?: string
  state?: 'normal' | 'hover'
}

export function CellOperation({
  variant, title, description, amount, amountSuffix, account, avatarSrc, state = 'normal',
}: CellOperationProps) {
  return (
    <article className="kit-cell-operation" data-variant={variant} data-state={state}>
      <span className="kit-cell-operation-avatar" aria-hidden="true">
        {avatarSrc ? <img src={avatarSrc} alt="" /> : <IconSvg name="star" className="kit-cell-operation-star" />}
      </span>
      <div className="kit-cell-operation-copy">
        <p>{title}</p>
        <small>{description}</small>
      </div>
      <div className="kit-cell-operation-amount">
        <p>{amount}<span>{amountSuffix}</span></p>
        <small>{account}</small>
      </div>
    </article>
  )
}
