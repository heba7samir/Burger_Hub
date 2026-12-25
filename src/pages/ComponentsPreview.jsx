
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiMoreVertical,
  FiInbox,
} from 'react-icons/fi'

import {
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  Dropdown,
  EmptyState,
  FormField,
  Input,
  LoadingState,
  MinimalTable,
  SeparatedTable,
  Modal,
  Pagination,
  SearchField,
  Select,
  Table,
} from '@/components/common'

function Section({ title, description, children }) {
  return (
    <section className="space-y-4 rounded-[2px] border border-border p-5">
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-sm text-muted">
            {description}
          </p>
        )}
      </div>

      {children}
    </section>
  )
}

export default function ComponentsPreview() {
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('burgers')
  const [page, setPage] = useState(1)

  const { control, handleSubmit } = useForm({
    defaultValues: {
      name: '',
      email: '',
    },
  })

  const onSubmit = (data) => {
    toast.success(`Form submitted: ${data.name}`)
    setModalOpen(false)
  }

  const dropdownItems = [
    { key: 'edit', label: 'Edit', icon: <FiEdit /> },
    { key: 'delete', label: 'Delete', icon: <FiTrash2 />, danger: true },
  ]

  const orders = [
    {
      id: '#1001',
      customer: 'Ahmed Mohamed',
      items: '2 Burgers',
      total: '450 EGP',
      status: 'Completed',
    },
    {
      id: '#1002',
      customer: 'Sara Ali',
      items: '1 Burger, 2 Drinks',
      total: '280 EGP',
      status: 'Pending',
    },
    {
      id: '#1003',
      customer: 'Omar Hassan',
      items: '3 Burgers',
      total: '620 EGP',
      status: 'Preparing',
    },
    {
      id: '#1004',
      customer: 'Mariam Ahmed',
      items: '2 Meals',
      total: '390 EGP',
      status: 'Cancelled',
    },
  ]

  const renderStatus = (row) => {
    const statusStyles = {
      Completed: 'bg-success/10 text-success',
      Pending: 'bg-warning/10 text-warning',
      Preparing: 'bg-brand/10 text-brand',
      Cancelled: 'bg-danger/10 text-danger',
    }

    return (
      <span
        className={`inline-flex rounded-sm px-3 py-1 text-xs font-semibold ${statusStyles[row.status]}`}
      >
        {row.status}
      </span>
    )
  }

  const orderColumns = [
    { key: 'id', label: 'Order ID' },
    { key: 'customer', label: 'Customer' },
    { key: 'items', label: 'Items' },
    { key: 'total', label: 'Total' },
    { key: 'status', label: 'Status', render: renderStatus },
  ]

  const dataTableColumns = [
    { key: 'id', header: 'Order ID' },
    { key: 'customer', header: 'Customer' },
    { key: 'items', header: 'Items' },
    { key: 'total', header: 'Total' },
    { key: 'status', header: 'Status', render: renderStatus },
  ]

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-10">

      <header>
        <h1 className="text-2xl font-bold text-foreground">
          Components Preview
        </h1>

        <p className="mt-2 text-sm text-muted">
          Temporary playground to test reusable common components.
        </p>
      </header>

      {/* Buttons */}
      <Section title="Buttons" description="Different button variants and states.">
        <div className="flex flex-wrap items-center gap-3">
          <Button onPress={() => toast.success('Primary clicked')}>Primary</Button>
          <Button variant="tertiary">Tertiary</Button>
          <Button variant="danger">Danger</Button>
          <Button isDisabled>Disabled</Button>
          <Button isLoading>Loading</Button>
          <Button icon={<FiPlus />}>With Icon</Button>
        </div>
      </Section>

      {/* Cards */}
      <Section title="Cards" description="Reusable card component with consistent styling.">
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="space-y-3">
            <p className="text-sm font-medium text-muted">Total Orders</p>
            <h3 className="text-3xl font-bold text-foreground">1,250</h3>
            <p className="text-sm text-success">+12% from last month</p>
          </Card>

          <Card className="space-y-3">
            <p className="text-sm font-medium text-muted">Total Revenue</p>
            <h3 className="text-3xl font-bold text-foreground">45,800 EGP</h3>
            <p className="text-sm text-muted">This month</p>
          </Card>
        </div>
      </Section>

      {/* Original Table */}
      <Section title="Table" description="Original reusable table component.">
        <Table columns={orderColumns} data={orders} rowKey="id" />
      </Section>

      {/* DataTable */}
      <Section title="Data Table" description="Alternative table with a minimal header and simple row dividers.">
        <DataTable columns={dataTableColumns} rows={orders} keyField="id" />
      </Section>

      {/* Minimal Table */}
      <Section title="Minimal Table" description="Clean table with subtle row separators and no outer frame.">
        <MinimalTable columns={orderColumns} data={orders} rowKey="id" />
      </Section>

      {/* Separated Table */}
      <Section title="Separated Table" description="Each row is visually separated with spacing between rows.">
        <SeparatedTable columns={orderColumns} data={orders} rowKey="id" />
      </Section>

      {/* Inputs */}
      <Section title="Inputs" description="Input fields and validation states.">
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Full name" placeholder="Enter your name" />
          <Input label="Email" placeholder="name@example.com" />
          <Input label="Input with description" description="This is a helper description." placeholder="Type something..." />
          <Input label="Input with error" error="This field is required." placeholder="Enter a value" />
          <Input label="Multiline" multiline rows={3} placeholder="Write something..." />
        </div>
      </Section>

      {/* Search Field */}
      <Section title="Search Field">
        <div className="max-w-md space-y-3">
          <SearchField placeholder="Search products..." value={search} onChange={setSearch} />
          <p className="text-sm text-muted">Search value: {search || 'Nothing entered yet'}</p>
        </div>
      </Section>

      {/* Select */}
      <Section title="Select">
        <div className="max-w-sm space-y-3">
          <Select
            label="Category"
            placeholder="Choose a category"
            options={[
              { value: 'burgers', label: 'Burgers' },
              { value: 'drinks', label: 'Drinks' },
              { value: 'sides', label: 'Sides' },
            ]}
            value={selectedCategory}
            onChange={setSelectedCategory}
          />
          <p className="text-sm text-muted">Selected: {selectedCategory}</p>
        </div>
      </Section>

      {/* Form Field */}
      <Section title="Form Field" description="Connected to React Hook Form.">
        <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-4">
          <FormField control={control} name="name" component={Input} label="Name" placeholder="Enter your name" />
          <FormField control={control} name="email" component={Input} label="Email" placeholder="Enter your email" />
          <Button type="submit">Submit Form</Button>
        </form>
      </Section>

      {/* Dropdown */}
      <Section title="Dropdown">
        <div className="flex items-center gap-4">
          <Dropdown
            trigger={<Button variant="tertiary" icon={<FiMoreVertical />}>Actions</Button>}
            items={dropdownItems}
            onAction={(key) => toast.info(`Selected: ${key}`)}
          />
        </div>
      </Section>

      {/* Modal */}
      <Section title="Modal">
        <Button onPress={() => setModalOpen(true)}>Open Modal</Button>

        <Modal
          isOpen={modalOpen}
          onOpenChange={setModalOpen}
          title="Example Modal"
          footer={
            <>
              <Button variant="tertiary" onPress={() => setModalOpen(false)}>Cancel</Button>
              <Button onPress={() => setModalOpen(false)}>Save</Button>
            </>
          }
        >
          <p className="text-sm text-muted">
            This is an example modal. You can test its open and close behavior.
          </p>
        </Modal>
      </Section>

      {/* Confirm Dialog */}
      <Section title="Confirm Dialog">
        <Button color="danger" onPress={() => setConfirmOpen(true)}>Delete Item</Button>

        <ConfirmDialog
          isOpen={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Delete this item?"
          description="This action cannot be undone."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          status="danger"
          onConfirm={() => {
            setConfirmOpen(false)
            toast.success('Item deleted')
          }}
        />
      </Section>

      {/* Pagination */}
      <Section title="Pagination">
        <div className="space-y-4">
          <Pagination page={page} pageSize={10} totalItems={120} onPageChange={setPage} />
          <p className="text-sm text-muted">Current page: {page}</p>
        </div>
      </Section>

      {/* Loading State */}
      <Section title="Loading State">
        <div className="rounded-[2px] border border-border p-5">
          <LoadingState label="Loading products..." />
        </div>
      </Section>

      {/* Empty State */}
      <Section title="Empty State">
        <EmptyState
          icon={<FiInbox />}
          title="No products found"
          description="There are no products to display right now."
          action={
            <Button onPress={() => toast.info('Add product clicked')}>
              <FiPlus />
              Add Product
            </Button>
          }
        />
      </Section>

      {/* Toast Notifications */}
      <Section title="Toast Notifications">
        <div className="flex flex-wrap gap-3">
          <Button onPress={() => toast.success('Saved successfully')}>Success</Button>
          <Button variant="tertiary" onPress={() => toast.error('Something went wrong')}>Error</Button>
          <Button variant="tertiary" onPress={() => toast.warning('Please check the entered data')}>Warning</Button>
          <Button variant="tertiary" onPress={() => toast.info('Here is some information')}>Info</Button>
        </div>
      </Section>

    </div>
  )
}