/**
 * Generic AcroForm filler for the official CERFA templates (13750 / 13757).
 *
 * The official CERFAs are XFA/AcroForm PDFs; pdf-lib strips the XFA layer and we
 * fill the AcroForm fields, which then render in Acrobat (AcroForm fallback) and
 * every other viewer. Forms are left EDITABLE (not flattened) so the admin can
 * correct any field before sending the dossier — human-in-the-loop by design.
 *
 * Each instruction is { name, type: "text"|"checkbox"|"radio"|"dropdown", value }.
 * Per-field failures (missing field, value not in a dropdown/radio option list)
 * are collected as warnings instead of aborting the whole fill.
 */
const { PDFDocument } = require("pdf-lib")

async function fillPdfForm(templateBytes, instructions) {
  const pdf = await PDFDocument.load(templateBytes, { ignoreEncryption: true })
  const form = pdf.getForm()
  const warnings = []
  let filled = 0

  for (const instruction of Array.isArray(instructions) ? instructions : []) {
    const { name, type } = instruction
    const value = instruction.value
    if (value === null || value === undefined || value === "") continue

    try {
      switch (type) {
        case "text":
          form.getTextField(name).setText(String(value))
          break
        case "checkbox": {
          const checkbox = form.getCheckBox(name)
          if (value) checkbox.check()
          else checkbox.uncheck()
          break
        }
        case "radio":
          form.getRadioGroup(name).select(String(value))
          break
        case "dropdown":
          form.getDropdown(name).select(String(value))
          break
        default:
          warnings.push(`Type de champ inconnu "${type}" pour ${name}.`)
          continue
      }
      filled += 1
    } catch (error) {
      warnings.push(`Champ ignore "${name}" (${type} = ${JSON.stringify(value)}): ${error.message}`)
    }
  }

  const bytes = Buffer.from(await pdf.save())
  return { bytes, warnings, filled }
}

module.exports = { fillPdfForm }
