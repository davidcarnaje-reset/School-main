/**
 * Evaluates whether a student is allowed to access the LMS Classroom.
 * Prevents 0 >= 0 bypasses when billing isn't assessed yet or enrollment is still Pending.
 */
export function evaluateStudentLmsAccess(student, billingItems = []) {
  if (!student) {
    return {
      isUnlocked: false,
      remainingBalance: 0,
      tuitionThreshold: 0,
      paymentStatus: 'Unpaid'
    };
  }

  const totalAmount = parseFloat(student.total_amount || 0);
  const paidAmount = parseFloat(student.paid_amount || 0);
  const remainingBalance = Math.max(0, totalAmount - paidAmount);

  const isPaidFull = totalAmount > 0 && paidAmount >= totalAmount - 1;
  const isPartial = totalAmount > 0 && paidAmount > 0 && paidAmount < totalAmount;
  const paymentStatus = isPaidFull ? 'Fully Paid' : isPartial ? 'Partial Payment' : 'Unpaid';

  const tuitionItem = billingItems.find(
    (item) =>
      parseInt(item.billing_id, 10) === parseInt(student.billing_id, 10) &&
      item.item_name &&
      (item.item_name.toLowerCase().includes('tuition') || item.item_name.toLowerCase().includes('tf'))
  );

  const tuitionAmount = tuitionItem ? parseFloat(tuitionItem.amount || 0) : 0;
  const actualTuitionPaid = tuitionItem ? parseFloat(tuitionItem.paid_amount || 0) : paidAmount;
  const tuitionThreshold = tuitionAmount > 0 ? tuitionAmount * 0.5 : totalAmount * 0.5;

  const enrollmentStatus = (student.enrollment_status || '').trim();
  const isEnrolled = enrollmentStatus === 'Enrolled';
  const isAssessedWithPayment = enrollmentStatus === 'Assessed' && paidAmount > 0;

  const hasMetPaymentRequirement =
    totalAmount > 0
      ? isPaidFull ||
        (tuitionThreshold > 0 && actualTuitionPaid >= tuitionThreshold - 1) ||
        (tuitionThreshold > 0 && paidAmount >= tuitionThreshold - 1)
      : isEnrolled && String(student.payment_status || '').toLowerCase() === 'paid';

  const isUnlocked = (isEnrolled || isAssessedWithPayment) && hasMetPaymentRequirement;

  return {
    isUnlocked,
    remainingBalance,
    tuitionThreshold,
    paymentStatus
  };
}
