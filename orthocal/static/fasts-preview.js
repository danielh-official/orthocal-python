// The feeds page's fasts preview: each day in its calendar table opens a
// modal <dialog> from a command="show-modal" button. Loaded with defer, so
// the dialogs exist when this runs.

// Closing a dialog returns focus to the day that opened it. Browsers
// do this themselves only when the clicked button took focus, and
// Safari doesn't focus buttons on click, so remember the opener.
const openers = new WeakMap();
for (const dialog of document.querySelectorAll('.fasts-preview-dialog')) {
    dialog.addEventListener('command', (event) => {
        if (event.command === 'show-modal') openers.set(dialog, event.source);
    });
    dialog.addEventListener('close', () => openers.get(dialog)?.focus());
}

// Browsers without invoker commands (Safari before 26.2): open and
// close the dialogs from the same command/commandfor buttons.
if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.addEventListener('click', (event) => {
        const button = event.target.closest('.fasts-preview button[commandfor]');
        const dialog = button && document.getElementById(button.getAttribute('commandfor'));
        if (!(dialog instanceof HTMLDialogElement)) return;
        if (button.getAttribute('command') === 'show-modal') {
            openers.set(dialog, button);
            dialog.showModal();
        }
        if (button.getAttribute('command') === 'close') dialog.close();
    });
}

// Browsers without closedby (Safari): close on a click outside the
// dialog. Esc already closes it everywhere.
if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('.fasts-preview-dialog')) {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
        dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
    }
}
