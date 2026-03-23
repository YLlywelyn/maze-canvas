function toggleSidebar()
{
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.querySelector('.toggle-btn');
    sidebar.classList.toggle('collapsed');
    toggleBtn.classList.toggle('collapsed');
}

class Stack
{
    #items;
    
    constructor()
    {
        this.#items = [];
    }
    
    Push(obj)
    {
        this.#items.push(obj);
    }
    Pop()
    {
        if (this.IsEmpty())
            throw new Error("Cannot pop from an empty stack.");
        return this.#items.pop();
    }
    Peek()
    {
        if (this.IsEmpty())
            throw new Error("Cannot peek into an empty stack.");
        return this.#items[this.#items.length - 1];
    }
    
    Size()
    {
        return this.#items.length;
    }
    IsEmpty()
    {
        return (this.#items.length === 0);
    }
}

class BasicGridCell
{
    parentGrid;
    col;
    row;
    #links;
    
    north;
    south;
    east;
    west;
    
    constructor(parentGrid, col, row)
    {
        this.parentGrid = parentGrid;
        this.col = col;
        this.row = row;
        
        this.#links = [];
    }
    
    GetNeighbours()
    {
        let neighbours = [];
        if (this.north != null) neighbours.push(this.north);
        if (this.south != null) neighbours.push(this.south);
        if (this.east != null) neighbours.push(this.east);
        if (this.west != null) neighbours.push(this.west);
        return neighbours;
    }
    
    Link(other, bidi=true)
    {
        if (!this.IsLinked(other))
            this.#links.push(other);
        if (bidi)
            other.Link(this, false);
    }
    Unlink(other, bidi=true)
    {
        if (this.IsLinked(other))
        {
            let index = this.#links.indexOf(other);
            this.#links.splice(index, 1);
        }
        if (bidi)
            other.Unlink(this, false);
    }
    IsLinked(other)
    {
        return this.#links.includes(other);
    }
    LinkCount()
    {
        return this.#links.length;
    }
}

class BasicGrid
{
    #colCount;
    #rowCount;
    #cells;
    
    constructor(colCount, rowCount)
    {
        this.#colCount = colCount;
        this.#rowCount = rowCount;
        
        this.#PrepareGrid();
        this.#ConfigureGrid();
    }
    
    #PrepareGrid()
    {
        this.#cells = [];
        for (let row = 0; row < this.#rowCount; row++)
        {
            this.#cells.push([]);
            for (let col = 0; col < this.#colCount; col++)
            {
                this.#cells[row].push(new BasicGridCell(this, col, row));
            }
        }
    }
    #ConfigureGrid()
    {
        for (let row = 0; row < this.#rowCount; row++)
        {
            for (let col = 0; col < this.#colCount; col++)
            {
                this.#cells[row][col].north = this.GetCell(col, row - 1);
                this.#cells[row][col].south = this.GetCell(col, row + 1);
                
                this.#cells[row][col].east = this.GetCell(col + 1, row);
                this.#cells[row][col].west = this.GetCell(col - 1, row);
            }
        }
    }
    
    GetCell(col, row)
    {
        if (row < 0 || row >= this.#rowCount || col < 0 || col >= this.#colCount)
            return null;
        return this.#cells[row][col];
    }
    GetRandomCell()
    {
        let col = Math.floor(Math.random() * this.#colCount);
        let row = Math.floor(Math.random() * this.#rowCount);
        return this.GetCell(col, row);
    }
    
    toString()
    {
        return `Basic Grid (${this.#colCount}x${this.#rowCount})`;
    }
    
    toCanvas()
    {
        let canvas = GetCanvas();
        let context = GetContext();
        
        let cellSize = 32;
        //canvas.height = cellSize * this.#rowCount;
        //canvas.width = cellSize * this.#colCount;
        
        context.strokeStyle = settings.fgColour;
        
        for (let row = 0; row < this.#rowCount; row++)
        {
            for (let col = 0; col < this.#colCount; col++)
            {
                let cell = this.GetCell(col, row);
                let x1 = col * cellSize;
                let y1 = row * cellSize;
                let x2 = (col + 1) * cellSize;
                let y2 = (row + 1) * cellSize;
                
                if (cell.north == null)
                {
                    context.moveTo(x1, y1);
                    context.lineTo(x2, y1);
                    context.stroke();
                }
                if (cell.south == null || !cell.IsLinked(cell.south))
                {
                    context.moveTo(x1, y2);
                    context.lineTo(x2, y2);
                    context.stroke();
                }
                if (cell.west == null)
                {
                    context.moveTo(x1, y1);
                    context.lineTo(x1, y2);
                    context.stroke();
                }
                if (cell.east == null || !cell.IsLinked(cell.east))
                {
                    context.moveTo(x2, y1);
                    context.lineTo(x2, y2);
                    context.stroke();
                }
            }
        }
    }
}

function RecursiveBacktracker(grid)
{
    let stack = new Stack();
    
    stack.Push(grid.GetRandomCell());
    
    while (!stack.IsEmpty())
    {
        let current = stack.Peek();
        let neighbours = current.GetNeighbours().filter((cell) => cell.LinkCount() === 0);
        
        if (neighbours.length === 0)
            stack.Pop();
        else
        {
            let neighbour = neighbours[Math.floor(Math.random()*neighbours.length)];
            current.Link(neighbour);
            stack.Push(neighbour);
        }
    }
    
    return grid;
}

function ReadSettings()
{
    return {
        "fgColour": $("#fgColour").first().val(),
        "bgColour": $("#bgColour").first().val(),
        "colCount": $("#colCount").first().val(),
        "rowCount": $("#rowCount").first().val(),
        "gridType": $("#gridType").first().val(),
        "mazeAlgorithm": $("#mazeAlgorithm").first().val()
    };
}

function UpdateMaze()
{
    settings = ReadSettings();
    
    switch (settings.gridType)
    {
        default:
        case "SquareGrid":
            grid = new BasicGrid(settings.colCount, settings.rowCount);
            break;
    }
    
    switch (settings.mazeAlgorithm)
    {
        case "RecursiveBacktracker":
            grid = RecursiveBacktracker(grid);
            break;
    }
}

function DrawMaze()
{
    var canvas = GetCanvas();
    var context = GetContext();
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    context.fillStyle = settings.bgColour;
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    context.save();
    context.translate(translatePos.x, translatePos.y);
    context.scale(scale, scale);
    
    grid.toCanvas();
    
    canvas.toBlob((blob) =>
        {
            URL.revokeObjectURL(currentImgUrl);
            currentImgUrl = URL.createObjectURL(blob);
            $("#downloadButton").first().attr("href", currentImgUrl);
        });
    
    context.restore();
}

window.onload = function()
{
    var canvas = GetCanvas();

    translatePos =
    {
        x: canvas.width / 2,
        y: canvas.height / 2
    };

    scale = 1.0;
    var scaleMultiplier = 0.8;
    var startDragOffset = {};
    var mouseDown = false;
    
    // use wheel event to zoom
    canvas.addEventListener("wheel", function(evt)
    {
        evt.preventDefault();
        
        scale += evt.deltaY * -0.001;
        
        scale = Math.min(Math.max(0.125, scale), 4);
        
        DrawMaze();
    });

    // add event listeners to handle screen drag
    canvas.addEventListener("mousedown", function(evt)
    {
        mouseDown = true;
        startDragOffset.x = evt.clientX - translatePos.x;
        startDragOffset.y = evt.clientY - translatePos.y;
    });

    canvas.addEventListener("mouseup", function(evt)
    {
        mouseDown = false;
    });

    canvas.addEventListener("mouseover", function(evt)
    {
        mouseDown = false;
    });

    canvas.addEventListener("mouseout", function(evt)
    {
        mouseDown = false;
    });

    canvas.addEventListener("mousemove", function(evt)
    {
        if (mouseDown)
        {
            translatePos.x = evt.clientX - startDragOffset.x;
            translatePos.y = evt.clientY - startDragOffset.y;
            DrawMaze();
        }
    });
    
    document.getElementById("UpdateButton").addEventListener("click", function(evt)
    {
        UpdateMaze();
        DrawMaze();
    });

    // draw the maze
    UpdateMaze();
    DrawMaze();
};

function GetCanvas()
{
    return document.getElementById("theCanvas");
}
function GetContext()
{
    return GetCanvas().getContext("2d");
}

var translatePos;
var scale;
var settings;
var grid;
var currentImgUrl;
