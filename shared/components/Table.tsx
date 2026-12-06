import { Table as MantineTable, ScrollArea, type TableProps } from "@mantine/core"
import { forwardRef, type ReactNode } from "react"

interface CustomTableProps extends Omit<TableProps, "children"> {
  children: ReactNode
  scrollable?: boolean
}

export const Table = forwardRef<HTMLTableElement, CustomTableProps>(
  ({ children, scrollable = true, ...props }, ref) => {
    const tableContent = (
      <MantineTable ref={ref} striped highlightOnHover withTableBorder withColumnBorders {...props}>
        {children}
      </MantineTable>
    )

    return scrollable ? <ScrollArea>{tableContent}</ScrollArea> : tableContent
  },
)

Table.displayName = "Table"
