import { shuffle, insertAtRandom, insertAfter } from './utils.js'

/**
 * 答题控制器
 */
export function createQuiz(questions, config, onComplete) {
  const mainQuestions = shuffle(questions.main)
  const gate = config.catnipGate || config.drinkGate
  const catnipGateQ1 = questions.special.find((q) => q.id === gate.questionId)
  const catnipGateQ2 = questions.special.find((q) => q.id === 'catnip_gate_q2' || q.id === 'drink_gate_q2')

  let queue = insertAtRandom(mainQuestions, catnipGateQ1)
  let current = 0
  let answers = {}
  let isCatnipHigh = false

  const els = {
    fill: document.getElementById('progress-fill'),
    text: document.getElementById('progress-text'),
    kicker: document.getElementById('question-kicker'),
    qText: document.getElementById('question-text'),
    options: document.getElementById('options'),
  }

  function totalCount() {
    return queue.length
  }

  function updateProgress() {
    const pct = (current / totalCount()) * 100
    els.fill.style.width = pct + '%'
    els.text.textContent = `${Math.min(current + 1, totalCount())} / ${totalCount()}`
  }

  function renderQuestion() {
    const q = queue[current]
    els.qText.textContent = q.text
    if (els.kicker) {
      els.kicker.textContent = `猫咪视角 · 第 ${current + 1} 题`
    }

    els.options.innerHTML = ''
    q.options.forEach((opt, index) => {
      const btn = document.createElement('button')
      btn.className = 'btn btn-option'
      const key = document.createElement('span')
      key.className = 'opt-key'
      key.textContent = String.fromCharCode(65 + index)
      const label = document.createElement('span')
      label.className = 'opt-label'
      label.textContent = opt.label
      btn.append(key, label)
      btn.addEventListener('click', () => selectOption(q, opt))
      els.options.appendChild(btn)
    })

    updateProgress()
  }

  function selectOption(question, option) {
    answers[question.id] = option.value

    const nipVal = gate.nipTriggerValue ?? gate.drunkTriggerValue

    // 猫薄荷门：若选薄荷激光局（值同 gate.triggerValue），插入追问
    if (question.id === gate.questionId && option.value === gate.triggerValue) {
      queue = insertAfter(queue, question.id, catnipGateQ2)
    }

    // 猫薄荷彩蛋（SIAMNIP）检测
    if ((question.id === 'catnip_gate_q2' || question.id === 'drink_gate_q2') && option.value === nipVal) {
      isCatnipHigh = true
    }

    current++
    if (current >= totalCount()) {
      onComplete(answers, isCatnipHigh)
    } else {
      renderQuestion()
    }
  }

  function start() {
    current = 0
    answers = {}
    isCatnipHigh = false
    queue = insertAtRandom(shuffle(questions.main), catnipGateQ1)
    renderQuestion()
  }

  return { start, renderQuestion }
}
