// Require at least four digits and allow common national-number separators.
export const nationalPhonePattern = String.raw`(?=(?:[^0-9]*[0-9]){4})[0-9 .\(\)\-]{4,25}`;

const requiredTextControl = 'input[type="text"][required], input:not([type])[required], textarea[required]';

export function checkRequiredText(control, message) {
  if (control.matches(requiredTextControl)) {
    control.setCustomValidity(control.value && !control.value.trim() ? message : "");
  }
}

export function reportFormValidity(form, message) {
  for (const control of form.querySelectorAll(requiredTextControl)) {
    checkRequiredText(control, message);
  }
  return form.reportValidity();
}
