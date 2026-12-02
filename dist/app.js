'use strict';

const resourceInfo = {
  income: {
    title: '上班族工资、社保与个税实用手册',
    category: '收入与权益',
    description: '逐项核对应发工资、个人扣款和到账金额，查五险一金缴费记录。手册还用一组数字演示全年个税计算，并列出专项附加扣除的适用事项和填报步骤。',
    topics: ['工资条核对', '五险一金', '个人所得税']
  },
  ai: {
    title: '普通人的AI实用工具与指令手册',
    category: '工具与效率',
    description: '从整理照片中的文字、便签和交接记录入手，练习向 AI 交代任务并核对结果。手册收录 50 条提示词，覆盖工作文字、表格、学习、协作和求职等场景。',
    topics: ['任务说明', '工作记录与表格', '50 条提示词']
  },
  learning: {
    title: '职业技能提升与免费学习资源指南',
    category: '学习与成长',
    description: '按生产质检、设备技术、服务管理等岗位的实际任务选择技能，查找免费课程和证书信息，再用 30 天计划安排练习和记录学习成果。',
    topics: ['免费课程', '证书查询', '30 天学习计划']
  }
};

const resourceDialog = document.querySelector('#resource-dialog');
const copyDialog = document.querySelector('#copy-dialog');
let dialogOpener = null;

function restoreFocus() {
  if (dialogOpener && document.contains(dialogOpener)) {
    dialogOpener.focus({ preventScroll: true });
  }
  dialogOpener = null;
}

function showDialog(dialog, opener) {
  dialogOpener = opener;

  if (typeof dialog.showModal === 'function') {
    dialog.showModal();
    return;
  }

  dialog.classList.add('dialog-fallback');
  dialog.setAttribute('open', '');
  document.body.classList.add('dialog-fallback-open');
  dialog.querySelector('.dialog-close').focus();
}

function closeDialog(dialog) {
  if (typeof dialog.close === 'function') {
    dialog.close();
    return;
  }

  dialog.removeAttribute('open');
  dialog.classList.remove('dialog-fallback');
  document.body.classList.remove('dialog-fallback-open');
  restoreFocus();
}

document.querySelectorAll('[data-details]').forEach(button => {
  button.addEventListener('click', () => {
    const resource = resourceInfo[button.dataset.details];
    document.querySelector('#dialog-title').textContent = resource.title;
    document.querySelector('#dialog-category').textContent = resource.category;
    document.querySelector('#dialog-description').textContent = resource.description;

    const topics = document.querySelector('#dialog-topics');
    topics.textContent = '';
    resource.topics.forEach(topic => {
      const label = document.createElement('span');
      label.textContent = topic;
      topics.appendChild(label);
    });

    showDialog(resourceDialog, button);
  });
});

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelectorAll('.dialog-close, .dialog-done').forEach(button => {
    button.addEventListener('click', () => closeDialog(dialog));
  });
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    const isOutside = event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (event.target === dialog && isOutside) closeDialog(dialog);
  });
  dialog.addEventListener('close', restoreFocus);
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const fallback = document.querySelector('dialog.dialog-fallback[open]');
  if (fallback) closeDialog(fallback);
});

let toastTimer;

function showToast(message) {
  const toast = document.querySelector('#toast');
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('visible');
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 3500);
}

document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', async () => {
    const url = new URL('/', window.location.href).href;

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(url);
        showToast('链接已复制，可以粘贴保存');
        return;
      } catch {
        // The copy field below also works when clipboard permission is denied.
      }
    }

    const input = document.querySelector('#copy-url');
    input.value = url;
    showDialog(copyDialog, button);
    input.focus();
    input.select();
  });
});
