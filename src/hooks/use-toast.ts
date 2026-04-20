import * as React from "react"

export function useToast() {
  return {
    toast: (props: { title?: string, description?: React.ReactNode, variant?: 'default' | 'destructive' }) => {
      console.log(`[TOAST: ${props.variant || 'default'}] ${props.title} - ${props.description}`);
      // Uncomment to use native alerts if needed for demo purposes
      // alert(`${props.title}: ${props.description}`);
    }
  };
}
