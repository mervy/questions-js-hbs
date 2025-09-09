document.addEventListener('DOMContentLoaded', () => {
  // Selecionar alternativa
  document.body.addEventListener('click', function(e) {
    if (e.target.classList.contains('option-btn') && !e.target.classList.contains('revealed')) {
      const button = e.target;
      const questionCard = button.closest('.card');

      // Limpa seleção anterior
      const allOptions = questionCard.querySelectorAll('.option-btn');
      allOptions.forEach(opt => {
        opt.classList.remove('selected');
        opt.querySelector('.option-icon').innerHTML = '';
      });

      // Seleciona esta
      button.classList.add('selected');
      button.querySelector('.option-icon').innerHTML = '<i class="bi bi-check-circle text-primary"></i>';

      // Marca que usuário selecionou
      questionCard.dataset.userSelected = 'true';
    }
  });

  // Ver Resposta
  document.body.addEventListener('click', function(e) {
    if (!e.target.classList.contains('reveal-answer-btn')) return;

    const button = e.target;
    const questionId = button.dataset.questionId;
    const questionCard = button.closest(`.card[data-question-id="${questionId}"]`);
    const correctAnswer = questionCard.dataset.correct;

    if (questionCard.dataset.userSelected !== 'true') {
      alert('⚠️ Por favor, selecione uma alternativa antes de ver a resposta.');
      return;
    }

    const selectedButton = questionCard.querySelector('.option-btn.selected');
    const selectedOptionId = selectedButton.dataset.optionId;

    // Revela e colore
    const allOptionButtons = questionCard.querySelectorAll('.option-btn');
    allOptionButtons.forEach(btn => {
      btn.classList.add('revealed');
      const iconSpan = btn.querySelector('.option-icon');
      const optionId = btn.dataset.optionId;

      if (optionId === correctAnswer) {
        btn.classList.add('correct');
        iconSpan.innerHTML = '<i class="bi bi-check"></i>';
      }

      if (optionId === selectedOptionId && optionId !== correctAnswer) {
        btn.classList.add('incorrect');
        iconSpan.innerHTML = '<i class="bi bi-x"></i>';
      }
    });

    // Mostra feedback
    const feedbackDiv = questionCard.querySelector('.feedback');
    const feedbackAlert = feedbackDiv.querySelector('.feedback-alert');
    const feedbackIcon = feedbackDiv.querySelector('.feedback-icon');
    const feedbackText = feedbackDiv.querySelector('.feedback-text');

    if (selectedOptionId === correctAnswer) {
      feedbackAlert.className = 'alert alert-success d-flex align-items-center';
      feedbackIcon.className = 'bi bi-check-circle-fill';
      feedbackText.textContent = '✅ Acertou!';
    } else {
      feedbackAlert.className = 'alert alert-danger d-flex align-items-center';
      feedbackIcon.className = 'bi bi-x-circle-fill';
      feedbackText.textContent = '❌ Você errou!';
    }

    feedbackDiv.style.display = 'block';

    // Desativa botão
    button.disabled = true;
    button.classList.replace('btn-info', 'btn-secondary');
    button.innerHTML = '<i class="bi bi-check me-1"></i> Respondido';
  });
});