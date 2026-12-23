import { CUSTOMERS } from './customers'

export const getCustomer = slug => CUSTOMERS.find(entry => entry.slug === slug)
