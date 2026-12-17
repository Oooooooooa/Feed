import { useEffect, useId, useRef, useState } from 'react'
import { formatRubles } from './accounts'

export type FinancingRequest = { product: string; limit?: number }
export type FinancingSubmission = FinancingRequest & { id: string; amount: number; term: number; vehicle?: string }

export function FinancingApplication({ request, submitLabel = 'Создать заявку', onClose, onSubmit }: {
  request: FinancingRequest
  submitLabel?: string
  onClose: () => void
  onSubmit: (submission: FinancingSubmission) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [submitted, setSubmitted] = useState(false)
  const leasing = request.product === 'Лизинг'

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="savings-dialog" aria-labelledby={title} onClose={onClose}>
      <button type="button" className="savings-dialog__close" aria-label="Закрыть" onClick={() => dialog.current?.close()}>×</button>
      <h2 id={title}>{submitted ? 'Заявка создана' : leasing ? 'Заявка на лизинг' : 'Заявка на кредит'}</h2>
      {submitted ? (
        <p role="status">Демонстрационная заявка на продукт «{request.product}» появилась в разделе «Кредиты» → «Заявки».</p>
      ) : (
        <form onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          onSubmit({ ...request, id: crypto.randomUUID(), amount: Number(data.get('amount')),
            term: Number(data.get('term')), vehicle: leasing ? String(data.get('vehicle')) : undefined })
          setSubmitted(true)
        }}>
          <p>{request.product}{request.limit && <> · Одобрено до {formatRubles(request.limit)}</>}</p>
          {leasing && <label>Транспорт<select name="vehicle"><option>Легковой автомобиль</option><option>Коммерческий транспорт</option><option>Спецтехника</option></select></label>}
          {request.product === 'Кредит на развитие бизнеса' && (
            <ul style={{ margin: 0, paddingInlineStart: 20 }}>
              <li>До 5 лет</li>
              <li>Без залога.</li>
            </ul>
          )}
          <label>{leasing ? 'Стоимость автомобиля' : 'Сумма кредита'}<input name="amount" type="number" min="10000"
            max={request.limit} defaultValue={Math.min(request.limit ?? 1000000, 1000000)} required /></label>
          <label>Срок<select name="term" defaultValue="24"><option value="12">12 месяцев</option><option value="24">24 месяца</option><option value="36">36 месяцев</option></select></label>
          <button type="submit" className="savings-primary">{submitLabel}</button>
        </form>
      )}
    </dialog>
  )
}
