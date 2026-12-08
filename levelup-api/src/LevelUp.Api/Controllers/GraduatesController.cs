/*using LevelUp.Application.Graduates;
using Microsoft.AspNetCore.Mvc;

namespace LevelUp.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
public class GraduatesController(IGraduateService graduateService) : ControllerBase
{
    private readonly IGraduateService _graduateService = graduateService;

    // TODO add the graduate functionalities
}
*/
//catching the validation error that GraduateService throws.
using LevelUp.Application.Common.Exceptions;
using LevelUp.Application.Graduates;
using LevelUp.Domain.Entities;
//Gives me the web API tools (ControllerBase, Ok, NotFound, [HttpGet], etc.).
using Microsoft.AspNetCore.Mvc;
// The folder/group this class belongs to.
namespace LevelUp.Api.Controllers;
// The URL starts with "api/" plus the class name without "Controller" -> /api/graduates.
[Route("api/[controller]")]
// Turns on automatic API behaviour, like returning 400 for badly formed requests.
[ApiController]
// The service is handed in (injected) when the controller is created.
public class GraduatesController(IGraduateService graduateService) : ControllerBase
{
    private readonly IGraduateService _graduateService = graduateService;
// Runs when someone sends GET /api/graduates.
//CRUD OPERATIONS BELOW---------------------------------------------------------------
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<Graduate>), StatusCodes.Status200OK)]// Tells Swagger this can return 200 with a list of graduates.
    public async Task<ActionResult<IReadOnlyList<Graduate>>> GetAll(CancellationToken cancellationToken)// "async" means the server can do other work while waiting. The token lets the request be cancelled.
    {
        // Ask the service for all graduates that are not deleted.
        var graduates = await _graduateService.GetAllAsync(cancellationToken);
        return Ok(graduates);// Send them back with status 200 (OK).
    }

    [HttpGet("{id:guid}")]// Runs when someone sends GET /api/graduates/{id}. The id must be a valid Guid.
    [ProducesResponseType(typeof(Graduate), StatusCodes.Status200OK)]//tells swagger which statues codes to return.  hint: can return 200 with one graduate.
    [ProducesResponseType(StatusCodes.Status404NotFound)]// hint: can return 404 if the graduate isn't found.
    public async Task<ActionResult<Graduate>> GetById(Guid id, CancellationToken cancellationToken)//  id comes from the URL.
    {
        var graduate = await _graduateService.GetByIdAsync(id, cancellationToken);// Ask the service to find that graduate (null if it doesn't exist or is deleted).
        return graduate is null ? NotFound() : Ok(graduate);// If nothing was found send 404, otherwise send the graduate with 200.
    }

    [HttpPost]// Runs when someone sends POST /api/graduates.
    [ProducesResponseType(typeof(Graduate), StatusCodes.Status201Created)]//hint: can return 201 with the new graduate.
    [ProducesResponseType(StatusCodes.Status400BadRequest)]//hint: can return 400 if the data is invalid.
    public async Task<ActionResult<Graduate>> Create(GraduateRequest request, CancellationToken cancellationToken)// The request is the JSON body the client sent (the five allowed fields).
    {
        try // means: attempt this, and jump to "catch" if validation fails.
        {
            var graduate = await _graduateService.CreateAsync(request, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = graduate.GraduateId }, graduate);
        }
        catch (RequestValidationException ex)//means runs only if the service said the data was invalid.
        {
            return ValidationProblem(new ValidationProblemDetails(ex.Errors));// Send 400 with a list of what was wrong with each field.
        }
    }

    [HttpPut("{id:guid}")]// Runs when someone sends PUT /api/graduates/{id}.
    [ProducesResponseType(typeof(Graduate), StatusCodes.Status200OK)]//hint: can return 200 with the updated graduate.
    [ProducesResponseType(StatusCodes.Status400BadRequest)]//hint: can return 400 if the data is invalid.
    [ProducesResponseType(StatusCodes.Status404NotFound)]//hint: can return 404 if the graduate isn't found.
    public async Task<ActionResult<Graduate>> Update(Guid id, GraduateRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var graduate = await _graduateService.UpdateAsync(id, request, cancellationToken);
            return graduate is null ? NotFound() : Ok(graduate);// If nothing was found send 404, otherwise send the updated graduate with 200.
        }
        catch (RequestValidationException ex)
        {
            return ValidationProblem(new ValidationProblemDetails(ex.Errors));
        }
    }

    [HttpDelete("{id:guid}")]// Runs when someone sends DELETE /api/graduates/{id}.
    [ProducesResponseType(StatusCodes.Status204NoContent)]//hint: can return 204 if the graduate was deleted.
    [ProducesResponseType(StatusCodes.Status404NotFound)]//hint: can return 404 if the graduate isn't found.
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)//  id comes from the URL. is a soft delete
    {
        var deleted = await _graduateService.DeleteAsync(id, cancellationToken);// Ask the service to delete that graduate (true if it was deleted, false if it didn't exist or was already deleted).
        return deleted ? NoContent() : NotFound();// If it was deleted send 204, otherwise send 404.
    }
}
//check graduateservice for entire delete function to make sure its a soft delete. we are not entirely deleting the graduate, we are just marking it as deleted.
//CRUD Behaviour done until here.
//tried and tested all functions with working and non-working data. all functions are working as expected. 
// if firstname or eamil or dob not captured as it should, there wont be a generated ID for it however, a response of 400 or 404 will be shown. 