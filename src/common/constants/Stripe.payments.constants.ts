export const PAYMENT_INTENT_STATUS = {
  REQUIRES_PAYMENT_METHOD: 'requires_payment_method', // Needs a valid payment method
  REQUIRES_CONFIRMATION: 'requires_confirmation', // Needs manual confirmation
  REQUIRES_ACTION: 'requires_action', // Requires additional action (e.g., 3D Secure)
  PROCESSING: 'processing', // Payment is being processed
  SUCCEEDED: 'succeeded', // Payment completed successfully
  CANCELED: 'canceled', // Payment was canceled
  REQUIRES_CAPTURE: 'requires_capture', // Payment needs to be captured manually
  Charge_Failed: 'charge_failed',
};
